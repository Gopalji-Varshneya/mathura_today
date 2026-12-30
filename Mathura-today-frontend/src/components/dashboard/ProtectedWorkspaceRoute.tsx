import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useNewsroom } from '../../context/newsroom-context';
import type { UserRole } from '../../types/news';

const ROLE_DASHBOARD_PATH: Record<UserRole, string> = {
  super_admin: '/dashboard/super-admin',
  editor: '/dashboard/editor',
  reporter: '/dashboard/reporter',
};

interface ProtectedWorkspaceRouteProps {
  requiredRole: UserRole;
  children: ReactNode;
}

/**
 * Enforces role-based workspace isolation: redirects unauthenticated users to /login,
 * and redirects authenticated users to their own role's workspace if they visit another role's URL.
 */
export function ProtectedWorkspaceRoute({
  requiredRole,
  children,
}: ProtectedWorkspaceRouteProps) {
  const { currentUser, isAuthLoading } = useNewsroom();

  if (isAuthLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAFAF8] text-sm font-medium text-[#595959]">
        Loading workspace...
      </div>
    );
  }

  if (!currentUser || currentUser.status !== 'approved') {
    return <Navigate to="/login" replace />;
  }

  if (currentUser.role !== requiredRole) {
    return <Navigate to={ROLE_DASHBOARD_PATH[currentUser.role]} replace />;
  }

  return <>{children}</>;
}
