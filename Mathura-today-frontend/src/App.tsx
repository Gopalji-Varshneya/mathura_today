import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ProtectedWorkspaceRoute } from './components/dashboard/ProtectedWorkspaceRoute';
import { ArticleReaderModal } from './components/home/ArticleReaderModal';
import { PublicLayout } from './components/layout/PublicLayout';
import { useNewsroom } from './context/newsroom-context';
import { HomePage } from './pages/HomePage';
import { QuickUploadPage } from './pages/QuickUploadPage';
import { PhaseNoticePage } from './pages/PhaseNoticePage';
import { EditorRegisterPage } from './pages/auth/EditorRegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { LoginPage } from './pages/auth/LoginPage';
import { ReporterRegisterPage } from './pages/auth/ReporterRegisterPage';
import { EditorDashboard } from './pages/dashboards/EditorDashboard';
import { ReporterDashboard } from './pages/dashboards/ReporterDashboard';
import { SuperAdminDashboard } from './pages/dashboards/SuperAdminDashboard';
import { apiRequest } from './services/api';
import type { EditionId, NewsArticle, NewsCategoryId, NewsroomArticle } from './types/news';
import { toPublicNewsArticle } from './utils/articleMapper';

const VALID_EDITIONS: EditionId[] = ['all', 'up', 'delhi-ncr', 'national'];

export function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    articles: workflowArticles,
    categories,
    isPublicLoading,
    trackArticleView,
    fetchArticleById,
  } = useNewsroom();
  const [fetchedSharedArticle, setFetchedSharedArticle] = useState<NewsroomArticle | null>(null);
  const lastTrackedArticleRef = useRef<string | null>(null);

  const isHome = location.pathname === '/' || location.pathname.startsWith('/article/');
  const routeArticleId = location.pathname.startsWith('/article/')
    ? decodeURIComponent(location.pathname.slice('/article/'.length))
    : null;
  const articleIdFromUrl = routeArticleId || searchParams.get('article');
  const activeCategory: NewsCategoryId | 'all' =
    isHome && searchParams.get('category')
      ? (searchParams.get('category') as NewsCategoryId)
      : 'all';
  const rawEdition = isHome ? (searchParams.get('edition') as EditionId | null) : null;
  const selectedEdition: EditionId =
    rawEdition && VALID_EDITIONS.includes(rawEdition) ? rawEdition : 'all';
  const searchQuery = isHome ? (searchParams.get('q') ?? '') : '';

  const matchedLoadedArticle = useMemo(() => {
    if (!articleIdFromUrl) return null;
    return (
      workflowArticles.find(
        (item) =>
          item.status === 'Published' &&
          (item.id === articleIdFromUrl || item.id === decodeURIComponent(articleIdFromUrl)),
      ) ?? null
    );
  }, [articleIdFromUrl, workflowArticles]);

  useEffect(() => {
    if (!articleIdFromUrl || isPublicLoading) return;
    if (matchedLoadedArticle) {
      const needsAdditional =
        (matchedLoadedArticle.additionalImagesCount ?? 0) >
          matchedLoadedArticle.additionalImages.length ||
        matchedLoadedArticle.videoUrl === '__HAS_UPLOADED_VIDEO__';
      if (needsAdditional) {
        void fetchArticleById(matchedLoadedArticle.id);
      }
      return;
    }
    let cancelled = false;
    apiRequest<{ article: NewsroomArticle }>(
      `/articles/${encodeURIComponent(articleIdFromUrl)}`,
      {},
      false,
    )
      .then((res) => {
        if (!cancelled && res.article?.status === 'Published') {
          setFetchedSharedArticle(res.article);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [articleIdFromUrl, matchedLoadedArticle, isPublicLoading, fetchArticleById]);

  const selectedArticle: NewsArticle | null = useMemo(() => {
    if (!articleIdFromUrl) return null;
    const source =
      matchedLoadedArticle ||
      (fetchedSharedArticle?.id === articleIdFromUrl ? fetchedSharedArticle : null);
    return source ? toPublicNewsArticle(source, categories) : null;
  }, [articleIdFromUrl, matchedLoadedArticle, fetchedSharedArticle, categories]);

  useEffect(() => {
    if (!articleIdFromUrl) {
      lastTrackedArticleRef.current = null;
      return;
    }
    if (selectedArticle && lastTrackedArticleRef.current !== selectedArticle.id) {
      lastTrackedArticleRef.current = selectedArticle.id;
      void trackArticleView(selectedArticle.id);
    }
  }, [articleIdFromUrl, selectedArticle, trackArticleView]);

  const buildHomeUrl = (params: { category?: string; edition?: string; q?: string }) => {
    const next = new URLSearchParams();
    if (params.category && params.category !== 'all') next.set('category', params.category);
    if (params.edition && params.edition !== 'all') next.set('edition', params.edition);
    if (params.q?.trim()) next.set('q', params.q);
    const qs = next.toString();
    return qs ? `/?${qs}` : '/';
  };

  const handleSelectArticle = (article: NewsArticle) => {
    const next = new URLSearchParams(location.pathname === '/' ? searchParams : undefined);
    next.set('article', article.id);
    if (location.pathname === '/') {
      setSearchParams(next);
    } else {
      navigate(`/?${next.toString()}`);
    }
  };

  const handleCloseArticle = () => {
    if (location.pathname.startsWith('/article/')) {
      navigate('/', { replace: true });
      return;
    }
    const next = new URLSearchParams(searchParams);
    next.delete('article');
    setSearchParams(next, { replace: true });
  };

  const handleSelectCategory = (category: NewsCategoryId | 'all') => {
    navigate(buildHomeUrl({ category, edition: selectedEdition }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleEditionChange = (edition: EditionId) => {
    navigate(buildHomeUrl({ category: 'all', edition }));
  };

  const handleSearchChange = (query: string) => {
    if (!isHome) {
      navigate(buildHomeUrl({ q: query }));
      return;
    }
    const next = new URLSearchParams(searchParams);
    if (query) next.set('q', query);
    else next.delete('q');
    setSearchParams(next, { replace: true });
  };

  const withPublicShell = (node: ReactNode) => (
    <PublicLayout
      selectedEdition={selectedEdition}
      onEditionChange={handleEditionChange}
      activeCategory={activeCategory}
      onSelectCategory={handleSelectCategory}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      onSelectBreakingArticle={handleSelectArticle}
    >
      {node}
    </PublicLayout>
  );

  const homeElement = withPublicShell(
    <HomePage
      activeCategory={activeCategory}
      onSelectCategory={handleSelectCategory}
      selectedEdition={selectedEdition}
      onResetEdition={() => handleEditionChange('all')}
      searchQuery={searchQuery}
      onClearSearch={() => handleSearchChange('')}
      onSelectArticle={handleSelectArticle}
    />,
  );

  return (
    <>
      <Routes>
        {/* Public Homepage & Auth Pages share the Daily Bharat Public Masthead & Footer */}
        <Route path="/" element={homeElement} />
        <Route path="/article/:articleId" element={homeElement} />
        <Route path="/quick-upload" element={withPublicShell(<QuickUploadPage />)} />
        <Route path="/login" element={withPublicShell(<LoginPage />)} />
        <Route path="/register" element={<Navigate to="/register/reporter" replace />} />
        <Route path="/register/super-admin" element={<Navigate to="/login" replace />} />
        <Route path="/register/editor" element={withPublicShell(<EditorRegisterPage />)} />
        <Route path="/register/reporter" element={withPublicShell(<ReporterRegisterPage />)} />
        <Route path="/forgot-password" element={withPublicShell(<ForgotPasswordPage />)} />
        <Route path="/about" element={withPublicShell(<PhaseNoticePage pageKey="about" />)} />
        <Route path="/contact" element={withPublicShell(<PhaseNoticePage pageKey="contact" />)} />

        {/* Dedicated Role-Based Newsroom Workspaces inside the same application */}
        <Route
          path="/dashboard/super-admin"
          element={
            <ProtectedWorkspaceRoute requiredRole="super_admin">
              <SuperAdminDashboard />
            </ProtectedWorkspaceRoute>
          }
        />
        <Route
          path="/dashboard/editor"
          element={
            <ProtectedWorkspaceRoute requiredRole="editor">
              <EditorDashboard />
            </ProtectedWorkspaceRoute>
          }
        />
        <Route
          path="/dashboard/reporter"
          element={
            <ProtectedWorkspaceRoute requiredRole="reporter">
              <ReporterDashboard />
            </ProtectedWorkspaceRoute>
          }
        />

        <Route path="*" element={withPublicShell(<PhaseNoticePage pageKey="notFound" />)} />
      </Routes>

      <ArticleReaderModal
        key={selectedArticle?.id ?? 'closed'}
        article={selectedArticle}
        onClose={handleCloseArticle}
      />
    </>
  );
}

export default App;
