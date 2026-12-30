import {
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { UserRole } from '../../types/news';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';

export interface WorkspaceNavItem {
  id: string;
  label: string;
  icon: ReactNode;
  badgeCount?: number;
}

interface WorkspaceLayoutProps {
  role: UserRole;
  workspaceTitle: string;
  workspaceSubtitle: string;
  navItems: WorkspaceNavItem[];
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  children: ReactNode;
}

/**
 * Dedicated newsroom workspace shell with left sidebar, mobile drawer,
 * profile/notifications header, and explicit role separation.
 */
export function WorkspaceLayout({
  role,
  workspaceTitle,
  workspaceSubtitle,
  navItems,
  activeTab,
  onSelectTab,
  children,
}: WorkspaceLayoutProps) {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const { currentUser, logout, notifications, markNotificationsRead, resetDemoData } =
    useNewsroom();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const handleRefreshData = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await resetDemoData();
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (!notifOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [notifOpen]);

  const roleNotifications = notifications.filter((n) => n.targetRole === role);
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleSelectNav = (tabId: string) => {
    if (tabId === 'logout') {
      handleLogout();
      return;
    }
    onSelectTab(tabId);
    setSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#FAFAF8] text-[#252525]">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen ? (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      {/* Left Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-[#E5E2DA] bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E5E2DA] px-4 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <img
              src="/images/mathura-today-icon.webp"
              alt="Mathura Today"
              className="h-9 w-9 shrink-0 rounded object-contain"
            />
            <div>
              <span className="block font-[Inter,sans-serif] text-base font-extrabold tracking-tight text-[#C62828]">
                MATHURA TODAY
              </span>
              <span className="block text-[11px] font-semibold text-[#595959]">
                {workspaceTitle}
              </span>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded p-1 text-[#4A4A4A] hover:bg-[#F3F1EC] lg:hidden cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="border-b border-[#E5E2DA] bg-[#FDF1F1] px-4 py-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-[#C62828]">
            {workspaceTitle}
          </p>
          <p className="text-xs text-[#4A4A4A]">{workspaceSubtitle}</p>
        </div>

        <nav aria-label={workspaceTitle} className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-left text-sm font-semibold transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#C62828] text-white'
                    : 'text-[#252525] hover:bg-[#F3F1EC] hover:text-[#C62828]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                {typeof item.badgeCount === 'number' && item.badgeCount > 0 ? (
                  <span
                    className={`rounded-full px-2 py-0.5 font-[Inter,sans-serif] text-[11px] font-bold ${
                      isActive ? 'bg-white text-[#C62828]' : 'bg-[#FDF1F1] text-[#C62828]'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#E5E2DA] p-3">
          <Link
            to="/"
            className="flex w-full items-center justify-center gap-2 rounded-md border border-[#D0CCC2] bg-white px-3 py-2 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>{isHi ? 'पब्लिक वेबसाइट देखें' : 'View Public Website'}</span>
          </Link>
          <button
            type="button"
            onClick={handleRefreshData}
            disabled={isRefreshing}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-[#E5E2DA] bg-[#FAFAF8] px-3 py-1.5 text-[11px] font-semibold text-[#595959] hover:border-[#C62828] hover:text-[#C62828] disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>
              {isRefreshing
                ? isHi
                  ? 'रीफ्रेश हो रहा है...'
                  : 'Refreshing...'
                : isHi
                  ? 'डेटा रीफ्रेश करें'
                  : 'Refresh Data'}
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Workspace Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-[#E5E2DA] bg-white px-3 py-3 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="shrink-0 rounded border border-[#E5E2DA] p-1.5 text-[#252525] hover:border-[#C62828] lg:hidden cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="hindi-headline truncate text-base font-bold text-[#252525] sm:text-lg">
                {workspaceTitle}
              </h1>
              <p className="hidden truncate text-xs text-[#6B6B6B] sm:block">{workspaceSubtitle}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <LanguageSwitcher align="right" />

            {/* Notifications */}
            <div ref={notifRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((prev) => !prev);
                  if (!notifOpen && unreadCount > 0) {
                    markNotificationsRead(role);
                  }
                }}
                aria-label="Notifications"
                className="relative rounded-md border border-[#D0CCC2] bg-white p-2 text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#C62828] font-[Inter,sans-serif] text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                ) : null}
              </button>

              {notifOpen ? (
                <div className="absolute right-0 z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] rounded-md border border-[#E5E2DA] bg-white p-3 shadow-lg sm:w-80">
                  <div className="mb-2 flex items-center justify-between border-b border-[#E5E2DA] pb-2">
                    <span className="text-xs font-bold text-[#252525]">
                      {isHi ? 'सूचनाएं' : 'Notifications'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[#6B6B6B] hover:text-[#C62828] cursor-pointer"
                    >
                      {isHi ? 'बंद करें' : 'Close'}
                    </button>
                  </div>
                  {roleNotifications.length === 0 ? (
                    <p className="py-3 text-center text-xs text-[#6B6B6B]">
                      {isHi ? 'कोई नई सूचना नहीं है।' : 'No new notifications.'}
                    </p>
                  ) : (
                    <ul className="max-h-64 space-y-2 overflow-y-auto">
                      {roleNotifications.slice(0, 6).map((n) => (
                        <li
                          key={n.id}
                          className="rounded border border-[#E5E2DA] bg-[#FAFAF8] p-2 text-xs text-[#252525]"
                        >
                          <p>{n.message}</p>
                          <span className="mt-1 block text-[10px] text-[#6B6B6B]">
                            {n.createdAt}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : null}
            </div>

            {/* Profile Badge */}
            {currentUser ? (
              <div className="hidden items-center gap-2 rounded-md border border-[#E5E2DA] bg-[#FAFAF8] px-3 py-1.5 sm:flex">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C62828] text-xs font-bold text-white">
                  {currentUser.fullName.charAt(0)}
                </div>
                <div className="text-left">
                  <p className="max-w-36 truncate text-xs font-bold text-[#252525]">
                    {currentUser.fullName}
                  </p>
                  <p className="text-[10px] text-[#6B6B6B]">{currentUser.email}</p>
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleLogout}
              title={isHi ? 'लॉगआउट' : 'Logout'}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#C62828]/40 bg-[#FDF1F1] px-2.5 py-1.5 text-xs font-semibold text-[#C62828] hover:bg-[#C62828] hover:text-white cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden md:inline">{isHi ? 'लॉगआउट' : 'Logout'}</span>
            </button>

            <button
              type="button"
              onClick={handleRefreshData}
              disabled={isRefreshing}
              aria-label={isHi ? 'डैशबोर्ड डेटा रीफ्रेश करें' : 'Refresh dashboard data'}
              title={isHi ? 'डेटा रीफ्रेश करें' : 'Refresh Data'}
              className="inline-flex items-center justify-center rounded-md border border-[#D0CCC2] bg-white p-2 text-[#252525] transition-colors hover:border-[#C62828] hover:text-[#C62828] disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin text-[#C62828]' : ''}`} />
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-3 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
