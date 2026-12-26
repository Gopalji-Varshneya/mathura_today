import { ArrowLeft, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/language-context';

type NoticePageKey = 'login' | 'register' | 'about' | 'contact' | 'notFound';

interface PhaseNoticePageProps {
  pageKey: NoticePageKey;
}

/**
 * Clean bilingual placeholder route for pages scheduled in Phase 2/3
 * so language state persists seamlessly across navigation.
 */
export function PhaseNoticePage({ pageKey }: PhaseNoticePageProps) {
  const { t } = useLanguage();
  const content = t.pages[pageKey];
  const badgeLabel = pageKey === 'notFound' ? t.notFoundBadge : t.phase2Badge;

  return (
    <section className="mx-auto my-10 max-w-2xl rounded-lg border border-[#E5E2DA] bg-white p-6 shadow-[0_1px_3px_rgba(37,37,37,0.06)] sm:p-8">
      <div className="inline-flex items-center gap-1.5 rounded bg-[#FDF1F1] px-2.5 py-1 text-xs font-bold text-[#C62828]">
        <Info className="h-3.5 w-3.5" />
        <span>{badgeLabel}</span>
      </div>

      <h1 className="hindi-headline mt-4 text-2xl font-bold text-[#252525] sm:text-3xl">
        {content.title}
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[#4A4A4A] sm:text-base">
        {content.description}
      </p>

      <div className="mt-6 border-t border-[#E5E2DA] pt-5">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded bg-[#C62828] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#9E1C1C]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{t.returnHome}</span>
        </Link>
      </div>
    </section>
  );
}
