import { useState, type ReactNode } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { ProtectedWorkspaceRoute } from './components/dashboard/ProtectedWorkspaceRoute';
import { ArticleReaderModal } from './components/home/ArticleReaderModal';
import { PublicLayout } from './components/layout/PublicLayout';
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
import type { EditionId, NewsArticle, NewsCategoryId } from './types/news';

export function App() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<NewsCategoryId | 'all'>('all');
  const [selectedEdition, setSelectedEdition] = useState<EditionId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  const handleSelectCategory = (category: NewsCategoryId | 'all') => {
    setActiveCategory(category);
    setSearchQuery('');
    navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditionChange = (edition: EditionId) => {
    setSelectedEdition(edition);
    setActiveCategory('all');
    navigate('/');
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    if (window.location.pathname !== '/') {
      navigate('/');
    }
  };

  const withPublicShell = (node: ReactNode) => (
    <PublicLayout
      selectedEdition={selectedEdition}
      onEditionChange={handleEditionChange}
      activeCategory={activeCategory}
      onSelectCategory={handleSelectCategory}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      onSelectBreakingArticle={setSelectedArticle}
    >
      {node}
    </PublicLayout>
  );

  return (
    <>
      <Routes>
        {/* Public Homepage & Auth Pages share the Daily Bharat Public Masthead & Footer */}
        <Route
          path="/"
          element={withPublicShell(
            <HomePage
              activeCategory={activeCategory}
              onSelectCategory={handleSelectCategory}
              selectedEdition={selectedEdition}
              onResetEdition={() => setSelectedEdition('all')}
              searchQuery={searchQuery}
              onClearSearch={() => setSearchQuery('')}
              onSelectArticle={setSelectedArticle}
            />,
          )}
        />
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

      <ArticleReaderModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
    </>
  );
}

export default App;
