import { ArrowLeft, Newspaper } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';

interface AuthCardShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  maxWidth?: 'md' | 'xl';
}

/**
 * Shared editorial auth card shell displaying Daily Bharat masthead, tagline,
 * heading, main form body, and return-to-home navigation.
 */
export function AuthCardShell({
  title,
  subtitle,
  children,
  maxWidth = 'xl',
}: AuthCardShellProps) {
  const { t } = useLanguage();
  const widthClass = maxWidth === 'md' ? 'max-w-lg' : 'max-w-2xl';

  return (
    <section className="py-8 sm:py-10">
      <div
        className={`mx-auto w-full ${widthClass} overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.06)]`}
      >
        {/* Brand Masthead Strip */}
        <div className="border-b border-[#E5E2DA] bg-[#FAFAF8] px-5 py-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded bg-[#C62828] text-white">
                <Newspaper className="h-5 w-5" />
              </span>
              <div>
                <span className="font-[Inter,sans-serif] text-xl font-extrabold tracking-tight text-[#C62828]">
                  {t.brandName}
                </span>
                <p className="text-xs font-semibold text-[#4A4A4A]">{t.tagline}</p>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded border border-[#D0CCC2] bg-white px-3 py-1.5 text-xs font-semibold text-[#252525] transition-colors hover:border-[#C62828] hover:text-[#C62828]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.returnHome}</span>
            </Link>
          </div>

          <div className="mt-5 border-t border-[#E5E2DA] pt-4">
            <h1 className="hindi-headline text-2xl font-bold text-[#252525] sm:text-[26px]">
              {title}
            </h1>
            <p className="mt-1 text-sm text-[#4A4A4A]">{subtitle}</p>
          </div>
        </div>

        <div className="p-5 sm:p-8">{children}</div>
      </div>
    </section>
  );
}
