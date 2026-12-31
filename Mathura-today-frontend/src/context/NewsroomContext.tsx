import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  ApiError,
  apiRequest,
  getApiToken,
  getCachedPublicData,
  getCachedUser,
  getCachedWorkspaceData,
  setApiToken,
  setCachedPublicData,
  setCachedUser,
  setCachedWorkspaceData,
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

function syncCaches(next: State) {
  if (next.categories.length > 0) {
    setCachedPublicData(
      next.categories,
      next.articles.filter((a) => a.status === 'Published'),
    );
  }
  if (next.currentUser?.id) {
    setCachedWorkspaceData(next.currentUser.id, {
      categories: next.categories,
      articles: next.articles,
      users: next.users,
      notifications: next.notifications,
    });
  }
}

export function NewsroomProvider({ children }: NewsroomProviderProps) {
  const [state, setState] = useState<State>(() => {
    const token = getApiToken();
    const cachedUser = token ? getCachedUser() : null;
    const workspaceCache = cachedUser ? getCachedWorkspaceData(cachedUser.id) : null;
    const publicCache = getCachedPublicData();

    return {
      users: workspaceCache?.users ?? [],
      articles: workspaceCache?.articles ?? publicCache?.articles ?? [],
      categories: workspaceCache?.categories ?? publicCache?.categories ?? [],
      notifications: workspaceCache?.notifications ?? [],
      currentUser: cachedUser,
    };
  });
  const [isAuthLoading, setIsAuthLoading] = useState(() =>
    Boolean(getApiToken()) && !getCachedUser(),
  );
  const [isPublicLoading, setIsPublicLoading] = useState(() => !getCachedPublicData());
  const [isWorkspaceLoading, setIsWorkspaceLoading] = useState(() => {
    const token = getApiToken();
    if (!token) return false;
    const cachedUser = getCachedUser();
    return !getCachedWorkspaceData(cachedUser?.id);
  });

  const upsertArticleInState = useCallback((article: NewsroomArticle) => {
    setState((prev) => {
      const exists = prev.articles.some((a) => a.id === article.id);
      const next: State = {
        ...prev,
        articles: exists
          ? prev.articles.map((a) => (a.id === article.id ? article : a))
          : [article, ...prev.articles],
      };
      syncCaches(next);
      return next;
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
      setState((prev) => {
        const next: State = {
          ...prev,
          categories: categoryResponse.categories,
          articles: articleResponse.articles,
        };
        syncCaches(next);
        return next;
      });
    } finally {
      setIsPublicLoading(false);
    }
  }, []);

  const refreshAuthenticatedData = useCallback(async (user: NewsroomUser) => {
    try {
      const requests: Promise<unknown>[] = [
        apiRequest<{ articles: NewsroomArticle[] }>('/articles'),
        apiRequest<{ notifications: NewsroomNotification[] }>('/notifications'),
      ];
      if (user.role === 'super_admin') {
        requests.push(apiRequest<{ users: NewsroomUser[] }>('/users'));
      }
      const [articleResponse, notificationResponse, userResponse] = await Promise.all(requests);
      const nextArticles = (articleResponse as { articles: NewsroomArticle[] }).articles;
      const nextNotifications = (notificationResponse as { notifications: NewsroomNotification[] }).notifications;
      const nextUsers = userResponse
        ? (userResponse as { users: NewsroomUser[] }).users
        : undefined;

      setState((prev) => {
        const next: State = {
          ...prev,
          articles: nextArticles,
          notifications: nextNotifications,
          users: nextUsers ?? prev.users,
        };
        syncCaches(next);
        return next;
      });
    } finally {
      setIsWorkspaceLoading(false);
      setIsPublicLoading(false);
    }
  }, []);

  const refreshNotifications = useCallback(async () => {
    const notificationResponse = await apiRequest<{ notifications: NewsroomNotification[] }>('/notifications');
    setState((prev) => {
      const next: State = {
        ...prev,
        notifications: notificationResponse.notifications,
      };
      syncCaches(next);
      return next;
    });
  }, []);

  useEffect(() => {
    if (!getApiToken()) {
      refreshPublicData().catch((error) => console.error('Failed to load public data:', error));
      return;
    }

    const cachedUser = getCachedUser();
    if (cachedUser) {
      // Fire every request in parallel so initial dashboard sync completes in 1 network round-trip
      const parallelCalls: Promise<unknown>[] = [
        apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
        apiRequest<{ user: NewsroomUser }>('/auth/me'),
        apiRequest<{ articles: NewsroomArticle[] }>('/articles'),
        apiRequest<{ notifications: NewsroomNotification[] }>('/notifications'),
      ];
      if (cachedUser.role === 'super_admin') {
        parallelCalls.push(apiRequest<{ users: NewsroomUser[] }>('/users'));
      }

      Promise.all(parallelCalls)
        .then(async ([categoryResponse, meResponse, articleResponse, notificationResponse, userResponse]) => {
          const user = (meResponse as { user: NewsroomUser }).user;
          setCachedUser(user);
          let resolvedUsers = userResponse
            ? (userResponse as { users: NewsroomUser[] }).users
            : [];
          if (user.role === 'super_admin' && cachedUser.role !== 'super_admin') {
            const extraUsers = await apiRequest<{ users: NewsroomUser[] }>('/users');
            resolvedUsers = extraUsers.users;
          }
          setState((prev) => {
            const next: State = {
              categories: (categoryResponse as { categories: NewsCategory[] }).categories,
              articles: (articleResponse as { articles: NewsroomArticle[] }).articles,
              notifications: (notificationResponse as { notifications: NewsroomNotification[] }).notifications,
              users: user.role === 'super_admin' ? resolvedUsers : prev.users,
              currentUser: user,
            };
            syncCaches(next);
            return next;
          });
          setIsAuthLoading(false);
          setIsWorkspaceLoading(false);
          setIsPublicLoading(false);
        })
        .catch((error) => {
          if (error instanceof ApiError && error.status === 401) {
            setApiToken(null);
            setState((prev) => ({ ...prev, currentUser: null, users: [], notifications: [] }));
          }
          setIsAuthLoading(false);
          setIsWorkspaceLoading(false);
          refreshPublicData().catch((err) => console.error('Failed to load public data:', err));
        });
      return;
    }

    Promise.all([
      apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
      apiRequest<{ user: NewsroomUser }>('/auth/me'),
    ])
      .then(async ([categoryResponse, { user }]) => {
        setCachedUser(user);
        const existingCache = getCachedWorkspaceData(user.id);
        setState((prev) => ({
          ...prev,
          categories: categoryResponse.categories,
          articles: existingCache?.articles ?? prev.articles,
          users: existingCache?.users ?? prev.users,
          notifications: existingCache?.notifications ?? prev.notifications,
          currentUser: user,
        }));
        setIsAuthLoading(false);
        setIsWorkspaceLoading(!existingCache);
        await refreshAuthenticatedData(user);
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          setApiToken(null);
          setState((prev) => ({ ...prev, currentUser: null, users: [], notifications: [] }));
        }
        setIsAuthLoading(false);
        setIsWorkspaceLoading(false);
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
      const workspaceCache = getCachedWorkspaceData(response.user.id);
      setIsAuthLoading(false);
      setIsWorkspaceLoading(!workspaceCache);
      setState((prev) => ({
        ...prev,
        currentUser: response.user,
        articles: workspaceCache?.articles ?? prev.articles,
        users: workspaceCache?.users ?? [],
        notifications: workspaceCache?.notifications ?? [],
        categories: workspaceCache?.categories.length ? workspaceCache.categories : prev.categories,
      }));
      // Sync live workspace data immediately without blocking login navigation
      void refreshAuthenticatedData(response.user).catch(() => {
        setIsWorkspaceLoading(false);
      });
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
    } catch {
      // Clear local session even if logout network call fails
    } finally {
      setApiToken(null);
      setIsWorkspaceLoading(false);
      setState((prev) => ({
        ...EMPTY_STATE,
        categories: prev.categories,
        articles: prev.articles.filter((a) => a.status === 'Published'),
      }));
      void refreshPublicData().catch(() => {});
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

  const updateUserStatusOptimistic = useCallback(async (
    userId: string,
    status: AccountStatus,
    rejectionReason?: string,
  ) => {
    let previousUsers: NewsroomUser[] = [];
    setState((prev) => {
      previousUsers = prev.users;
      const next: State = {
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId
            ? {
                ...u,
                status,
                rejectionReason: status === 'rejected' ? rejectionReason ?? u.rejectionReason : undefined,
              }
            : u,
        ),
      };
      syncCaches(next);
      return next;
    });

    try {
      const response = await apiRequest<{ user: NewsroomUser }>(`/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          ...(rejectionReason ? { rejectionReason } : {}),
        }),
      });
      setState((prev) => {
        const next: State = {
          ...prev,
          users: prev.users.map((u) => (u.id === userId ? response.user : u)),
        };
        syncCaches(next);
        return next;
      });
      void refreshNotifications().catch(() => {});
    } catch (error) {
      setState((prev) => {
        const next: State = { ...prev, users: previousUsers };
        syncCaches(next);
        return next;
      });
      throw error;
    }
  }, [refreshNotifications]);

  const approveRegistration = useCallback(
    (userId: string) => updateUserStatusOptimistic(userId, 'approved'),
    [updateUserStatusOptimistic],
  );

  const rejectRegistration = useCallback(
    (userId: string, reason?: string) => updateUserStatusOptimistic(userId, 'rejected', reason),
    [updateUserStatusOptimistic],
  );

  const setUserAccountStatus = useCallback(
    (userId: string, status: AccountStatus) => updateUserStatusOptimistic(userId, status),
    [updateUserStatusOptimistic],
  );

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

  const deleteArticle = useCallback(async (articleId: string, reason: string) => {
    await apiRequest(`/articles/${encodeURIComponent(articleId)}`, {
      method: 'DELETE',
      body: JSON.stringify({ reason }),
    });
    setState((prev) => {
      const next: State = {
        ...prev,
        articles: prev.articles.filter((article) => article.id !== articleId),
      };
      syncCaches(next);
      return next;
    });
  }, []);

  const fetchArchivedArticles = useCallback(async () => {
    const response = await apiRequest<{ articles: NewsroomArticle[] }>('/articles/archive');
    return response.articles;
  }, []);

  const restoreArticle = useCallback(async (articleId: string) => {
    const response = await apiRequest<{ article: NewsroomArticle }>(
      `/articles/${encodeURIComponent(articleId)}/restore`,
      { method: 'POST' },
    );
    upsertArticleInState(response.article);
  }, [upsertArticleInState]);

  const addCategory = useCallback(async (labelHi: string, labelEn: string) => {
    const response = await apiRequest<{ category: NewsCategory }>('/categories', {
      method: 'POST',
      body: JSON.stringify({ label: { hi: labelHi, en: labelEn } }),
    });
    setState((prev) => {
      const next: State = {
        ...prev,
        categories: [...prev.categories, response.category],
      };
      syncCaches(next);
      return next;
    });
  }, []);

  const deleteCategory = useCallback(async (categoryId: string) => {
    await apiRequest(`/categories/${encodeURIComponent(categoryId)}`, {
      method: 'DELETE',
    });
    setState((prev) => {
      const next: State = {
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      };
      syncCaches(next);
      return next;
    });
  }, []);

  const markNotificationsRead = useCallback((role: UserRole) => {
    setState((prev) => {
      const next: State = {
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.targetRole === role ? { ...n, read: true } : n,
        ),
      };
      syncCaches(next);
      return next;
    });
    void apiRequest('/notifications/read-all', { method: 'PATCH' }).catch(() => {});
  }, []);

  const resetDemoData = useCallback(async () => {
    if (state.currentUser) {
      const [categoryResponse] = await Promise.all([
        apiRequest<{ categories: NewsCategory[] }>('/categories', {}, false),
        refreshAuthenticatedData(state.currentUser),
      ]);
      setState((prev) => {
        const next: State = {
          ...prev,
          categories: categoryResponse.categories,
        };
        syncCaches(next);
        return next;
      });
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
        setState((prev) => {
          const next: State = {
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
          };
          syncCaches(next);
          return next;
        });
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
        setState((prev) => {
          const next: State = {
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
          };
          syncCaches(next);
          return next;
        });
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
      setState((prev) => {
        const next: State = {
          ...prev,
          articles: response.articles,
        };
        syncCaches(next);
        return next;
      });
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
    isWorkspaceLoading,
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
    deleteArticle,
    fetchArchivedArticles,
    restoreArticle,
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
    isWorkspaceLoading,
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
    deleteArticle,
    fetchArchivedArticles,
    restoreArticle,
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
