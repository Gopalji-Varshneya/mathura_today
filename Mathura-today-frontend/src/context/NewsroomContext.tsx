import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { ApiError, apiRequest, getApiToken, setApiToken } from '../services/api';
import type {
  AccountStatus,
  NewsCategory,
  NewsroomArticle,
  NewsroomNotification,
  NewsroomUser,
  UserRole,
  WorkflowStatus,
} from '../types/news';
import {
  NewsroomContext,
  type ArticleUpsertPayload,
  type LoginResult,
  type RegisterPayload,
} from './newsroom-context';

interface NewsroomProviderProps {
  children: ReactNode;
}

interface State {
  users: NewsroomUser[];
  articles: NewsroomArticle[];
  categories: NewsCategory[];
  notifications: NewsroomNotification[];
  currentUser: NewsroomUser | null;
}

const EMPTY_STATE: State = {
  users: [],
  articles: [],
  categories: [],
  notifications: [],
  currentUser: null,
};

export function NewsroomProvider({ children }: NewsroomProviderProps) {
  const [state, setState] = useState<State>(EMPTY_STATE);
  const [isPublicLoading, setIsPublicLoading] = useState(true);

  const refreshPublicData = useCallback(async () => {
    try {
      const [categoryResponse, articleResponse] = await Promise.all([
        apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
        apiRequest<{ articles: NewsroomArticle[] }>('/articles', {}, false),
      ]);
      setState((prev) => ({
        ...prev,
        categories: categoryResponse.categories,
        articles: articleResponse.articles,
      }));
    } finally {
      setIsPublicLoading(false);
    }
  }, []);

  const refreshAuthenticatedData = useCallback(async (user: NewsroomUser) => {
    const requests: Promise<unknown>[] = [
      apiRequest<{ articles: NewsroomArticle[] }>('/articles'),
      apiRequest<{ notifications: NewsroomNotification[] }>('/notifications'),
    ];
    if (user.role === 'super_admin') {
      requests.push(apiRequest<{ users: NewsroomUser[] }>('/users'));
    }
    const [articleResponse, notificationResponse, userResponse] = await Promise.all(requests);
    setState((prev) => ({
      ...prev,
      articles: (articleResponse as { articles: NewsroomArticle[] }).articles,
      notifications: (notificationResponse as { notifications: NewsroomNotification[] }).notifications,
      users: userResponse
        ? (userResponse as { users: NewsroomUser[] }).users
        : prev.users,
    }));
  }, []);

  useEffect(() => {
    refreshPublicData().catch((error) => console.error('Failed to load public data:', error));

    if (!getApiToken()) return;
    apiRequest<{ user: NewsroomUser }>('/auth/me')
      .then(async ({ user }) => {
        setState((prev) => ({ ...prev, currentUser: user }));
        await refreshAuthenticatedData(user);
      })
      .catch(() => setApiToken(null));
  }, [refreshPublicData, refreshAuthenticatedData]);

  const loginWithCredentials = useCallback(async (
    identifier: string,
    password: string,
  ): Promise<LoginResult> => {
    try {
      const response = await apiRequest<{ token: string; user: NewsroomUser }>(
        '/auth/login',
        {
          method: 'POST',
          body: JSON.stringify({ identifier: identifier.trim(), password, rememberMe: false }),
        },
        false,
      );
      setApiToken(response.token);
      setState((prev) => ({ ...prev, currentUser: response.user }));
      await refreshAuthenticatedData(response.user);
      await refreshPublicData();
      return { ok: true, user: response.user };
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.code === 'PENDING_APPROVAL') {
          const pendingUser = (error.details as { user?: NewsroomUser } | undefined)?.user;
          if (pendingUser) return { ok: false, reason: 'pending_approval', user: pendingUser };
        }
        if (error.code === 'REGISTRATION_REJECTED') {
          const rejectedUser = (error.details as { user?: NewsroomUser } | undefined)?.user;
          if (rejectedUser) return { ok: false, reason: 'rejected', user: rejectedUser };
        }
      }
      return { ok: false, reason: 'invalid_credentials' };
    }
  }, [refreshAuthenticatedData, refreshPublicData]);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } finally {
      setApiToken(null);
      setState((prev) => ({
        ...prev,
        currentUser: null,
        users: [],
        notifications: [],
      }));
      await refreshPublicData();
    }
  }, [refreshPublicData]);

  const registerUser = useCallback(async (
    payload: RegisterPayload,
  ): Promise<{ ok: true; user: NewsroomUser } | { ok: false; message: string }> => {
    const endpoint = payload.role === 'editor'
      ? '/auth/register/editor'
      : '/auth/register/reporter';
    try {
      const response = await apiRequest<{ user: NewsroomUser }>(
        endpoint,
        { method: 'POST', body: JSON.stringify(payload) },
        false,
      );
      return { ok: true, user: response.user };
    } catch (error) {
      return {
        ok: false,
        message: error instanceof Error ? error.message : 'Registration failed.',
      };
    }
  }, []);

  const sendRegistrationOtp = useCallback(async (email: string) => {
    try {
      await apiRequest('/auth/register/email-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }, false);
      return { ok: true as const };
    } catch (error) {
      return {
        ok: false as const,
        message: error instanceof Error ? error.message : 'Could not send verification code.',
      };
    }
  }, []);

  const approveRegistration = useCallback(async (userId: string) => {
    await apiRequest(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'approved' }),
    });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
  }, [refreshAuthenticatedData, state.currentUser]);

  const rejectRegistration = useCallback(async (userId: string, reason?: string) => {
    await apiRequest(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'rejected', rejectionReason: reason }),
    });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
  }, [refreshAuthenticatedData, state.currentUser]);

  const setUserAccountStatus = useCallback(async (
    userId: string,
    status: AccountStatus,
  ) => {
    await apiRequest(`/users/${userId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
  }, [refreshAuthenticatedData, state.currentUser]);

  const saveArticle = useCallback(async (
    payload: ArticleUpsertPayload,
    targetStatus: WorkflowStatus,
  ): Promise<{ ok: true; article: NewsroomArticle } | { ok: false; message: string }> => {
    if (!state.currentUser) {
      return {
        ok: false,
        message: 'कृपया पहले लॉगिन करें। (Please log in first.)',
      };
    }
    try {
      const body = {
        headline: payload.headline,
        shortDescription: payload.shortDescription,
        content: payload.content,
        categoryId: payload.categoryId,
        state: payload.state,
        city: payload.city,
        featuredImage: payload.featuredImage,
        additionalImages: payload.additionalImages,
        videoUrl: payload.videoUrl,
        sourceLinks: payload.sourceLinks,
        status: targetStatus,
      };
      const response = await apiRequest<{ article: NewsroomArticle }>(
        payload.id ? `/articles/${payload.id}` : '/articles',
        { method: payload.id ? 'PATCH' : 'POST', body: JSON.stringify(body) },
      );
      await refreshAuthenticatedData(state.currentUser);
      await refreshPublicData();
      return { ok: true, article: response.article };
    } catch (error) {
      console.error('Failed to save article:', error);
      if (error instanceof ApiError && error.status === 401) {
        return {
          ok: false,
          message:
            'आपका लॉगिन सत्र समाप्त हो गया है। कृपया लॉगआउट करके दोबारा लॉगिन करें। (Session expired, please log in again.)',
        };
      }
      return {
        ok: false,
        message:
          error instanceof Error
            ? error.message
            : 'लेख सहेजने में त्रुटि हुई। कृपया पुनः प्रयास करें।',
      };
    }
  }, [refreshAuthenticatedData, refreshPublicData, state.currentUser]);

  const runArticleAction = useCallback(async (
    articleId: string,
    action: string,
    extra: Record<string, string> = {},
  ) => {
    await apiRequest(`/articles/${articleId}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action, ...extra }),
    });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
    await refreshPublicData();
  }, [refreshAuthenticatedData, refreshPublicData, state.currentUser]);

  const editorUpdateArticle = useCallback(async (
    articleId: string,
    updates: Partial<ArticleUpsertPayload>,
    nextStatus?: WorkflowStatus,
  ) => {
    await apiRequest(`/articles/${articleId}`, {
      method: 'PATCH',
      body: JSON.stringify({ ...updates, status: nextStatus }),
    });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
    await refreshPublicData();
  }, [refreshAuthenticatedData, refreshPublicData, state.currentUser]);

  const editorRequestCorrections = useCallback(
    (articleId: string, feedback: string) =>
      runArticleAction(articleId, 'request_corrections', { feedback }),
    [runArticleAction],
  );
  const editorRejectArticle = useCallback(
    (articleId: string, reason: string) =>
      runArticleAction(articleId, 'reject', { reason }),
    [runArticleAction],
  );
  const editorApproveReview = useCallback(
    (articleId: string) => runArticleAction(articleId, 'approve_review'),
    [runArticleAction],
  );
  const editorForwardToSuperAdmin = useCallback(
    (articleId: string) => runArticleAction(articleId, 'forward'),
    [runArticleAction],
  );
  const superAdminApproveAndPublish = useCallback(
    (articleId: string) => runArticleAction(articleId, 'publish'),
    [runArticleAction],
  );
  const superAdminRejectArticle = useCallback(
    (articleId: string, reason: string) =>
      runArticleAction(articleId, 'reject', { reason }),
    [runArticleAction],
  );
  const superAdminUnpublishArticle = useCallback(
    (articleId: string) => runArticleAction(articleId, 'unpublish'),
    [runArticleAction],
  );

  const addCategory = useCallback(async (labelHi: string, labelEn: string) => {
    await apiRequest('/categories', {
      method: 'POST',
      body: JSON.stringify({ label: { hi: labelHi, en: labelEn } }),
    });
    await refreshPublicData();
  }, [refreshPublicData]);

  const deleteCategory = useCallback(async (categoryId: string) => {
    await apiRequest(`/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    });
    await refreshPublicData();
  }, [refreshPublicData]);

  const markNotificationsRead = useCallback(async (role: UserRole) => {
    void role;
    await apiRequest('/notifications/read-all', { method: 'PATCH' });
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
  }, [refreshAuthenticatedData, state.currentUser]);

  const resetDemoData = useCallback(async () => {
    await refreshPublicData();
    if (state.currentUser) await refreshAuthenticatedData(state.currentUser);
  }, [refreshAuthenticatedData, refreshPublicData, state.currentUser]);

  const value = useMemo(() => ({
    users: state.users,
    articles: state.articles,
    categories: state.categories,
    notifications: state.notifications,
    currentUser: state.currentUser,
    isPublicLoading,
    loginWithCredentials,
    logout,
    registerUser,
    sendRegistrationOtp,
    approveRegistration,
    rejectRegistration,
    setUserAccountStatus,
    saveArticle,
    editorUpdateArticle,
    editorRequestCorrections,
    editorRejectArticle,
    editorApproveReview,
    editorForwardToSuperAdmin,
    superAdminApproveAndPublish,
    superAdminRejectArticle,
    superAdminUnpublishArticle,
    addCategory,
    deleteCategory,
    markNotificationsRead,
    resetDemoData,
  }), [
    state,
    isPublicLoading,
    loginWithCredentials,
    logout,
    registerUser,
    sendRegistrationOtp,
    approveRegistration,
    rejectRegistration,
    setUserAccountStatus,
    saveArticle,
    editorUpdateArticle,
    editorRequestCorrections,
    editorRejectArticle,
    editorApproveReview,
    editorForwardToSuperAdmin,
    superAdminApproveAndPublish,
    superAdminRejectArticle,
    superAdminUnpublishArticle,
    addCategory,
    deleteCategory,
    markNotificationsRead,
    resetDemoData,
  ]);

  return <NewsroomContext.Provider value={value}>{children}</NewsroomContext.Provider>;
}
