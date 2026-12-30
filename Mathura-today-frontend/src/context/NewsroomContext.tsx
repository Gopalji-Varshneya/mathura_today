import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ApiError,
  apiRequest,
  getApiToken,
  getCachedPublicData,
  getCachedUser,
  setApiToken,
  setCachedPublicData,
  setCachedUser,
} from '../services/api';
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
  const [state, setState] = useState<State>(() => {
    const publicCache = getCachedPublicData();
    return {
      ...EMPTY_STATE,
      categories: publicCache?.categories ?? [],
      articles: publicCache?.articles ?? [],
      currentUser: getApiToken() ? getCachedUser() : null,
    };
  });
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(getApiToken()) && !getCachedUser(),
  );
  const [isPublicLoading, setIsPublicLoading] = useState(() => !getCachedPublicData());

  const upsertArticleInState = useCallback((article: NewsroomArticle) => {
    setState((prev) => {
      const exists = prev.articles.some((a) => a.id === article.id);
      return {
        ...prev,
        articles: exists
          ? prev.articles.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev.articles],
      };
    });
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const hasToken = Boolean(getApiToken());
      const [categoryResponse, articleResponse] = await Promise.all([
        apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
        apiRequest<{ articles: NewsroomArticle[] }>('/articles', {}, hasToken),
      ]);
      setCachedPublicData(
        categoryResponse.categories,
        hasToken
          ? articleResponse.articles.filter((a) => a.status === 'Published')
          : articleResponse.articles,
      );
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
    const nextArticles = (articleResponse as { articles: NewsroomArticle[] }).articles;
    setState((prev) => {
      if (prev.categories.length > 0) {
        setCachedPublicData(
          prev.categories,
          nextArticles.filter((a) => a.status === 'Published'),
        );
      }
      return {
        ...prev,
        articles: nextArticles,
        notifications: (notificationResponse as { notifications: NewsroomNotification[] }).notifications,
        users: userResponse
          ? (userResponse as { users: NewsroomUser[] }).users
          : prev.users,
      };
    });
  }, []);

  const refreshNotifications = useCallback(async () => {
    const notificationResponse = await apiRequest<{ notifications: NewsroomNotification[] }>('/notifications');
    setState((prev) => ({
      ...prev,
      notifications: notificationResponse.notifications,
    }));
  }, []);

  useEffect(() => {
    if (!getApiToken()) {
      refreshPublicData().catch((error) => console.error('Failed to load public data:', error));
      return;
    }

    Promise.all([
      apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
      apiRequest<{ user: NewsroomUser }>('/auth/me'),
    ])
      .then(async ([categoryResponse, { user }]) => {
        setCachedUser(user);
        setState((prev) => ({
          ...prev,
          categories: categoryResponse.categories,
          currentUser: user,
        }));
        setIsAuthLoading(false);
        try {
          await refreshAuthenticatedData(user);
        } finally {
          setIsPublicLoading(false);
        }
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          setApiToken(null);
          setState((prev) => ({ ...prev, currentUser: null }));
        }
        setIsAuthLoading(false);
        refreshPublicData().catch((err) => console.error('Failed to load public data:', err));
      });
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
      setCachedUser(response.user);
      setIsAuthLoading(false);
      setState((prev) => ({ ...prev, currentUser: response.user }));
      await refreshAuthenticatedData(response.user);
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
  }, [refreshAuthenticatedData]);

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
      upsertArticleInState(response.article);
      if (targetStatus !== 'Draft') {
        void refreshNotifications().catch(() => {});
      }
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
  }, [refreshNotifications, state.currentUser, upsertArticleInState]);

  const runArticleAction = useCallback(async (
    articleId: string,
    action: string,
    extra: Record<string, string> = {},
  ) => {
    const response = await apiRequest<{ article: NewsroomArticle }>(`/articles/${articleId}/actions`, {
      method: 'POST',
      body: JSON.stringify({ action, ...extra }),
    });
    upsertArticleInState(response.article);
    if (state.currentUser) {
      void refreshNotifications().catch(() => {});
    }
  }, [refreshNotifications, state.currentUser, upsertArticleInState]);

  const editorUpdateArticle = useCallback(async (
    articleId: string,
    updates: Partial<ArticleUpsertPayload>,
    nextStatus?: WorkflowStatus,
  ) => {
    const response = await apiRequest<{ article: NewsroomArticle }>(`/articles/${articleId}`, {
      method: 'PATCH',
      body: JSON.stringify({ ...updates, status: nextStatus }),
    });
    upsertArticleInState(response.article);
    if (state.currentUser && nextStatus && nextStatus !== 'Draft') {
      void refreshNotifications().catch(() => {});
    }
  }, [refreshNotifications, state.currentUser, upsertArticleInState]);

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
    if (state.currentUser) {
      const [categoryResponse] = await Promise.all([
        apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
        refreshAuthenticatedData(state.currentUser),
      ]);
      setState((prev) => ({
        ...prev,
        categories: categoryResponse.categories,
      }));
      return;
    }
    await refreshPublicData();
  }, [refreshAuthenticatedData, refreshPublicData, state.currentUser]);

  const trackArticleView = useCallback(async (articleId: string) => {
    try {
      const response = await apiRequest<{
        views: {
          viewsCount: number;
          views24h: number;
          viewsWeek: number;
          viewsMonth: number;
        };
      }>(`/articles/${encodeURIComponent(articleId)}/view`, { method: 'POST' }, false);
      if (response?.views) {
        setState((prev) => ({
          ...prev,
          articles: prev.articles.map((art) =>
            art.id === articleId
              ? {
                  ...art,
                  viewsCount: response.views.viewsCount,
                  views24h: response.views.views24h,
                  viewsWeek: response.views.viewsWeek,
                  viewsMonth: response.views.viewsMonth,
                }
              : art,
          ),
        }));
      }
    } catch {
      // Ignore view-tracking errors so reading experience is never interrupted
    }
  }, []);

  const fetchArticleById = useCallback(async (articleId: string): Promise<NewsroomArticle | null> => {
    try {
      const response = await apiRequest<{ article: NewsroomArticle }>(
        `/articles/${encodeURIComponent(articleId)}`,
        {},
        Boolean(getApiToken()),
      );
      if (response?.article) {
        setState((prev) => ({
          ...prev,
          articles: prev.articles.some((a) => a.id === response.article.id)
            ? prev.articles.map((a) =>
                a.id === response.article.id
                  ? {
                      ...a,
                      ...response.article,
                      viewsCount: response.article.viewsCount ?? a.viewsCount,
                      views24h: a.views24h,
                      viewsWeek: a.viewsWeek,
                      viewsMonth: a.viewsMonth,
                    }
                  : a,
              )
            : [response.article, ...prev.articles],
        }));
        return response.article;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const updateArticleShowcase = useCallback(async (
    articleId: string,
    type: 'video' | 'photo',
    updates: { visible?: boolean; position?: number },
  ) => {
    const response = await apiRequest<{ articles: NewsroomArticle[] }>(
      `/articles/${encodeURIComponent(articleId)}/showcase`,
      {
        method: 'PATCH',
        body: JSON.stringify({ type, ...updates }),
      },
    );
    if (response?.articles) {
      setState((prev) => ({
        ...prev,
        articles: response.articles,
      }));
    }
  }, []);

  const value = useMemo(() => ({
    users: state.users,
    articles: state.articles,
    categories: state.categories,
    notifications: state.notifications,
    currentUser: state.currentUser,
    isAuthLoading,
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
    trackArticleView,
    fetchArticleById,
    updateArticleShowcase,
  }), [
    state,
    isAuthLoading,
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
    trackArticleView,
    fetchArticleById,
    updateArticleShowcase,
  ]);

  return <NewsroomContext.Provider value={value}>{children}</NewsroomContext.Provider>;
}
