import { Calendar, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import { EDITIONS } from '../../data/mockNews';
import { formatUtilityDate } from '../../data/translations';
import type { EditionId, UserRole } from '../../types/news';

const ROLE_WORKSPACE_PATH: Record<UserRole, string> = {
  super_admin: '/dashboard/super-admin',
  editor: '/dashboard/editor',
  reporter: '/dashboard/reporter',
};

interface TopUtilityBarProps {
  selectedEdition: EditionId;
  onEditionChange: (edition: EditionId) => void;
}

/**
 * Top newspaper utility strip displaying localized date, regional edition selector, and staff portal links.
 */
export function TopUtilityBar({ selectedEdition, onEditionChange }: TopUtilityBarProps) {
  const { language, pickText, t } = useLanguage();
  const { currentUser } = useNewsroom();
  const formattedDate = formatUtilityDate(language);

  return (
    <div className="border-b border-[#E5E2DA] bg-[#F3F1EC] text-[11px] text-[#4A4A4A] sm:text-xs">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-1.5 px-3 py-1.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-5">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#252525]">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#C62828]" />
            <span>{formattedDate}</span>
          </span>

          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#C62828]" />
            <label htmlFor="edition-select" className="sr-only">
              {t.selectEditionLabel}
            </label>
            <select
              id="edition-select"
              value={selectedEdition}
              onChange={(e) => onEditionChange(e.target.value as EditionId)}
              className="rounded border border-[#D0CCC2] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#252525] focus:border-[#C62828] focus:outline-none cursor-pointer sm:text-xs"
            >
              {EDITIONS.map((edition) => (
                <option key={edition.id} value={edition.id}>
                  {t.editionPrefix} {pickText(edition.label)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="hidden items-center gap-4 sm:flex">
          <Link to="/about" className="hover:text-[#C62828]">
            {t.aboutUs}
          </Link>
          <Link to="/contact" className="hover:text-[#C62828]">
            {t.contactUs}
          </Link>
          <Link
            to="/register/reporter"
            className="font-semibold text-[#252525] hover:text-[#C62828]"
          >
            {t.reporterRegister}
          </Link>
          <Link
            to={currentUser ? ROLE_WORKSPACE_PATH[currentUser.role] : '/login'}
            className="inline-flex items-center gap-1 font-semibold text-[#C62828] hover:underline"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{currentUser ? currentUser.fullName : t.staffLogin}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
