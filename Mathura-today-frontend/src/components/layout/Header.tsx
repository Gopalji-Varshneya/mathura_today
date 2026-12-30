import { LayoutDashboard, Menu, Search, UserCheck, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsCategoryId, UserRole } from '../../types/news';
import { LanguageSwitcher } from '../ui/LanguageSwitcher';
import { RegistrationDropdown } from '../ui/RegistrationDropdown';

const ROLE_WORKSPACE_PATH: Record<UserRole, string> = {
  super_admin: '/dashboard/super-admin',
  editor: '/dashboard/editor',
  reporter: '/dashboard/reporter',
};

interface HeaderProps {
  activeCategory: NewsCategoryId | 'all';
  onSelectCategory: (category: NewsCategoryId | 'all') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

/**
 * Newspaper masthead, search bar, bilingual LanguageSwitcher, prominent Registration dropdown,
 * Login/Workspace button, and responsive category navigation bar.
 */
export function Header({
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
}: HeaderProps) {
  const { language, pickText, t } = useLanguage();
  const { currentUser, categories } = useNewsroom();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const target = document.getElementById('news-feed-start');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCategoryClick = (categoryId: NewsCategoryId | 'all') => {
    onSelectCategory(categoryId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.05)]">
      {/* Masthead Row */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? t.closeMenuLabel : t.openMenuLabel}
            className="inline-flex shrink-0 items-center justify-center rounded border border-[#E5E2DA] p-1.5 text-[#252525] hover:border-[#C62828] hover:text-[#C62828] lg:hidden cursor-pointer sm:p-2"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link
            to="/"
            onClick={() => handleCategoryClick('all')}
            className="flex min-w-0 items-center gap-2 sm:gap-3"
          >
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-2">
                <img
                  src="/images/mathura-today-logo.webp"
                  alt={t.brandName}
                  className="h-8 w-auto shrink-0 object-contain sm:h-12"
                />
                <span className="hidden rounded bg-[#FDF1F1] px-1.5 py-0.5 text-[10px] font-bold text-[#C62828] sm:inline-block">
                  {t.epaperBadge}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10px] font-semibold text-[#4A4A4A] sm:text-xs">
                {t.tagline}
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop Search, Language Switcher, Registration Dropdown & Login/Workspace */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative hidden lg:block">
            <label htmlFor="desktop-news-search" className="sr-only">
              {t.searchAriaLabel}
            </label>
            <input
              id="desktop-news-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-56 rounded-md border border-[#D0CCC2] bg-[#FAFAF8] py-1.5 pl-3 pr-9 text-sm text-[#252525] placeholder:text-[#6B6B6B] focus:border-[#C62828] focus:bg-white focus:outline-none xl:w-64"
            />
            <button
              type="submit"
              aria-label={t.searchButtonLabel}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#6B6B6B] hover:text-[#C62828] cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <LanguageSwitcher align="right" className="hidden sm:inline-block" />

          <RegistrationDropdown align="right" className="hidden sm:inline-block" />

          {currentUser ? (
            <Link
              to={ROLE_WORKSPACE_PATH[currentUser.role]}
              className="inline-flex items-center gap-1.5 rounded border border-[#C62828] bg-[#C62828] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E1C1C] sm:px-3 sm:text-sm"
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span className="sm:hidden">{language === 'hi' ? 'डैशबोर्ड' : 'Panel'}</span>
              <span className="hidden sm:inline">{language === 'hi' ? 'मेरा डैशबोर्ड' : 'Workspace'}</span>
            </Link>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded border border-[#C62828] bg-[#C62828] px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#9E1C1C] sm:px-3 sm:text-sm"
            >
              <UserCheck className="h-4 w-4" />
              <span>{t.loginShort}</span>
            </Link>
          )}
        </div>
      </div>

      {/* Category Navigation Bar */}
      <nav aria-label={t.mainCategoriesLabel} className="border-t border-[#E5E2DA] bg-[#C62828] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto py-1.5">
            <button
              type="button"
              onClick={() => handleCategoryClick('all')}
              className={`shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                activeCategory === 'all'
                  ? 'bg-white text-[#C62828]'
                  : 'text-white hover:bg-[#9E1C1C]'
              }`}
            >
              {t.homeNav}
            </button>
            {categories.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryClick(category.id)}
                  className={`shrink-0 rounded px-3 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-white text-[#C62828]'
                      : 'text-white hover:bg-[#9E1C1C]'
                  }`}
                >
                  {pickText(category.label)}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile Search, Language Switcher, Registration Dropdown & Quick Links Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-[#E5E2DA] bg-white px-4 py-3 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <label htmlFor="mobile-news-search" className="sr-only">
              {t.searchAriaLabel}
            </label>
            <input
              id="mobile-news-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.mobileSearchPlaceholder}
              className="w-full rounded-md border border-[#D0CCC2] bg-[#FAFAF8] py-2 pl-3 pr-10 text-sm text-[#252525] focus:border-[#C62828] focus:outline-none"
            />
            <button
              type="submit"
              aria-label={t.searchButtonLabel}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B6B6B]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-3">
            <RegistrationDropdown
              align="left"
              onNavigate={() => setMobileMenuOpen(false)}
            />
            <LanguageSwitcher align="right" />
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-[#E5E2DA] pt-2.5 text-xs font-medium text-[#4A4A4A]">
            <Link
              to="/about"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded bg-[#F3F1EC] px-2.5 py-1.5 hover:text-[#C62828]"
            >
              {t.aboutUs}
            </Link>
            <Link
              to="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded bg-[#F3F1EC] px-2.5 py-1.5 hover:text-[#C62828]"
            >
              {t.contactUs}
            </Link>
            <Link
              to={currentUser ? ROLE_WORKSPACE_PATH[currentUser.role] : '/login'}
              onClick={() => setMobileMenuOpen(false)}
              className="rounded bg-[#FDF1F1] px-2.5 py-1.5 font-semibold text-[#C62828]"
            >
              {currentUser
                ? language === 'hi'
                  ? 'मेरा डैशबोर्ड'
                  : 'Workspace'
                : t.loginShort}
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
