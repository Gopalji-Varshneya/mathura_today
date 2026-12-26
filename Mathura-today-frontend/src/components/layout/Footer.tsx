import { Mail, MapPin, Newspaper, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsCategoryId } from '../../types/news';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  onSelectCategory?: (category: NewsCategoryId | 'all') => void;
}

/**
 * Clean multi-column bilingual newspaper footer with category navigation, editorial links, and newsroom contact details.
 */
export function Footer({ onSelectCategory }: FooterProps) {
  const { pickText, t } = useLanguage();
  const { categories } = useNewsroom();

  const handleCategoryJump = (id: NewsCategoryId | 'all') => {
    if (onSelectCategory) {
      onSelectCategory(id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="mt-12 border-t-4 border-[#C62828] bg-[#1F1F1F] text-[#E5E2DA]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded bg-[#C62828] text-white">
                <Newspaper className="h-5 w-5" />
              </span>
              <div>
                <span className="font-[Inter,sans-serif] text-lg font-extrabold tracking-tight text-white">
                  {t.brandName}
                </span>
                <p className="text-xs font-medium text-[#D0CCC2]">{t.tagline}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#B8B4AC]">{t.footerAbout}</p>
          </div>

          {/* Categories Column */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">{t.footerCategoriesHeading}</h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#D0CCC2]">
              {categories.map((category) => (
                <li key={category.id}>
                  <button
                    type="button"
                    onClick={() => handleCategoryJump(category.id)}
                    className="hover:text-white hover:underline cursor-pointer"
                  >
                    {pickText(category.label)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Editorial & Staff Links */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">{t.footerOrgHeading}</h3>
            <ul className="space-y-2 text-xs text-[#D0CCC2]">
              <li>
                <Link to="/about" className="hover:text-white hover:underline">
                  {t.footerAboutLink}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white hover:underline">
                  {t.footerContactLink}
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white hover:underline">
                  {t.footerLoginLink}
                </Link>
              </li>
              <li>
                <Link to="/register/editor" className="hover:text-white hover:underline">
                  संपादक पंजीकरण (Editor)
                </Link>
              </li>
              <li>
                <Link to="/register/reporter" className="hover:text-white hover:underline">
                  रिपोर्टर पंजीकरण (Reporter)
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="mb-3 text-sm font-bold text-white">{t.footerOfficeHeading}</h3>
            <ul className="space-y-2.5 text-xs text-[#D0CCC2]">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C62828]" />
                <span>{t.footerAddress}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#C62828]" />
                <span className="font-[Inter,sans-serif]">newsdesk@dailybharat.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#C62828]" />
                <span className="font-[Inter,sans-serif]">+91 522 400 2480</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-5 text-xs text-[#9E9A92] sm:flex-row">
          <p>{t.footerCopyright(CURRENT_YEAR)}</p>
          <p>{t.footerMotto}</p>
        </div>
      </div>
    </footer>
  );
}
