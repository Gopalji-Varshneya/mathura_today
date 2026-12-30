import { ChevronDown, Eye, Flame, SlidersHorizontal, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle, TrendingPeriod } from '../../types/news';
import { NewsCard } from '../ui/NewsCard';
import { SectionHeading } from '../ui/SectionHeading';

interface HeroSectionProps {
  featuredArticle?: NewsArticle;
  isLoading?: boolean;
  latestArticles: NewsArticle[];
  trendingArticles: NewsArticle[];
  onSelectArticle: (article: NewsArticle) => void;
  onViewAllLatest: () => void;
}

function getPeriodViews(article: NewsArticle, period: TrendingPeriod): number {
  if (period === '24h') return article.views24h ?? 0;
  if (period === 'week') return article.viewsWeek ?? 0;
  return article.viewsMonth ?? 0;
}

/**
 * Top newspaper fold: Lead Featured Story (left/center), Latest News stack, and Trending News rail (right).
 */
export function HeroSection({
  featuredArticle,
  isLoading = false,
  latestArticles,
  trendingArticles,
  onSelectArticle,
  onViewAllLatest,
}: HeroSectionProps) {
  const { language, pickText, t } = useLanguage();
  const isHi = language === 'hi';
  const [trendingPeriod, setTrendingPeriod] = useState<TrendingPeriod>('24h');
  const [periodMenuOpen, setPeriodMenuOpen] = useState(false);
  const periodMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!periodMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (periodMenuRef.current && !periodMenuRef.current.contains(event.target as Node)) {
        setPeriodMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [periodMenuOpen]);

  const periodOptions: { id: TrendingPeriod; shortLabel: string; fullLabel: string }[] = [
    {
      id: '24h',
      shortLabel: isHi ? '24 घंटे' : '24 Hours',
      fullLabel: isHi ? '24 घंटे में ट्रेंडिंग' : 'Trending in 24 Hours',
    },
    {
      id: 'week',
      shortLabel: isHi ? 'सप्ताह' : 'Week',
      fullLabel: isHi ? 'इस सप्ताह ट्रेंडिंग' : 'Trending in a Week',
    },
    {
      id: 'month',
      shortLabel: isHi ? 'महीना' : 'Month',
      fullLabel: isHi ? 'इस महीने ट्रेंडिंग' : 'Trending in a Month',
    },
  ];

  const activePeriodMeta =
    periodOptions.find((opt) => opt.id === trendingPeriod) ?? periodOptions[0];

  const rankedTrendingArticles = useMemo(() => {
    const anyLifetimeViews = trendingArticles.some((a) => (a.viewsCount ?? 0) > 0);
    const sorted = [...trendingArticles].sort((a, b) => {
      const diffPeriod = getPeriodViews(b, trendingPeriod) - getPeriodViews(a, trendingPeriod);
      if (diffPeriod !== 0) return diffPeriod;
      const diffTotal = (b.viewsCount ?? 0) - (a.viewsCount ?? 0);
      if (diffTotal !== 0) return diffTotal;
      return (
        new Date(b.publishedIso || 0).getTime() - new Date(a.publishedIso || 0).getTime()
      );
    });

    if (!anyLifetimeViews) {
      return sorted;
    }

    const withViewsInPeriod = sorted.filter((a) => getPeriodViews(a, trendingPeriod) > 0);
    return withViewsInPeriod;
  }, [trendingArticles, trendingPeriod]);

  return (
    <section className="py-5 sm:py-6" aria-label={t.latestNewsTitle}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left & Center Column: Featured Story + Top Latest Cards */}
        <div className="space-y-5 lg:col-span-8">
          {featuredArticle ? (
            <NewsCard article={featuredArticle} variant="featured" onSelect={onSelectArticle} />
          ) : isLoading ? (
            <div className="animate-pulse overflow-hidden rounded-md border border-[#E5E2DA] bg-white">
              <div className="aspect-[16/9] w-full bg-[#ECE9E1]" />
              <div className="space-y-3 p-4 sm:p-5">
                <div className="h-6 w-4/5 rounded bg-[#E5E2DA]" />
                <div className="h-4 w-full rounded bg-[#F3F1EC]" />
                <div className="h-4 w-2/3 rounded bg-[#F3F1EC]" />
              </div>
            </div>
          ) : (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center shadow-[0_1px_3px_rgba(37,37,37,0.06)]">
              <p className="text-sm font-medium text-[#6B6B6B]">
                {isHi
                  ? 'फ़िलहाल कोई प्रकाशित खबर उपलब्ध नहीं है।'
                  : 'No published news stories available yet.'}
              </p>
            </div>
          )}

          <div>
            <SectionHeading
              title={t.latestNewsTitle}
              subtitle={t.latestNewsSubtitle}
              actionLabel={t.allLatestNews}
              onAction={onViewAllLatest}
            />
            {latestArticles.length === 0 ? (
              isLoading ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-pulse">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex gap-3 rounded-md border border-[#E5E2DA] bg-white p-3"
                    >
                      <div className="h-20 w-24 shrink-0 rounded bg-[#ECE9E1] sm:h-24 sm:w-32" />
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-3 w-20 rounded bg-[#ECE9E1]" />
                        <div className="h-4 w-full rounded bg-[#E5E2DA]" />
                        <div className="h-4 w-3/4 rounded bg-[#F3F1EC]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-md border border-[#E5E2DA] bg-white p-5 text-center text-xs text-[#6B6B6B]">
                  {isHi
                    ? 'अभी कोई ताज़ा प्रकाशित खबर उपलब्ध नहीं है।'
                    : 'No recently published news available yet.'}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {latestArticles.slice(0, 4).map((article) => (
                  <NewsCard
                    key={article.id}
                    article={article}
                    variant="horizontal"
                    onSelect={onSelectArticle}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Rail: Trending News */}
        <aside className="lg:col-span-4">
          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 shadow-[0_1px_3px_rgba(37,37,37,0.06)]">
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b-2 border-[#C62828] pb-2.5">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#C62828]" />
                <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                  {t.trendingNewsTitle}
                </h2>
              </div>

              {/* Side Filter Icon Dropdown for 24h / Week / Month */}
              <div ref={periodMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setPeriodMenuOpen((prev) => !prev)}
                  aria-label={isHi ? 'ट्रेंडिंग अवधि चुनें' : 'Select trending timeframe'}
                  title={activePeriodMeta.fullLabel}
                  className="inline-flex items-center gap-1 rounded border border-[#D0CCC2] bg-[#FAFAF8] px-2 py-1 text-[11px] font-bold text-[#252525] transition-colors hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
                >
                  <TrendingUp className="h-3.5 w-3.5 text-[#C62828]" />
                  <span>{activePeriodMeta.shortLabel}</span>
                  <SlidersHorizontal className="h-3 w-3 text-[#6B6B6B]" />
                  <ChevronDown className="h-3 w-3 text-[#6B6B6B]" />
                </button>

                {periodMenuOpen ? (
                  <div className="absolute right-0 z-30 mt-1.5 w-48 rounded-md border border-[#E5E2DA] bg-white py-1 shadow-lg">
                    {periodOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setTrendingPeriod(opt.id);
                          setPeriodMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold cursor-pointer ${
                          trendingPeriod === opt.id
                            ? 'bg-[#FDF1F1] text-[#C62828]'
                            : 'text-[#252525] hover:bg-[#FAFAF8]'
                        }`}
                      >
                        <span>{opt.fullLabel}</span>
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            {/* Quick Timeframe Pills */}
            <div className="mb-3 flex flex-wrap gap-1.5">
              {periodOptions.map((opt) => {
                const isSelected = trendingPeriod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTrendingPeriod(opt.id)}
                    className={`rounded px-2.5 py-1 text-[11px] font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#C62828] text-white'
                        : 'border border-[#E5E2DA] bg-[#FAFAF8] text-[#4A4A4A] hover:border-[#C62828] hover:text-[#C62828]'
                    }`}
                  >
                    {opt.shortLabel}
                  </button>
                );
              })}
            </div>

            {rankedTrendingArticles.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#6B6B6B]">
                {isLoading
                  ? isHi
                    ? 'ट्रेंडिंग खबरें लोड हो रही हैं...'
                    : 'Loading trending stories...'
                  : isHi
                    ? `${activePeriodMeta.shortLabel} में अभी कोई ट्रेंडिंग व्यू दर्ज नहीं है।`
                    : `No trending views recorded for ${activePeriodMeta.shortLabel.toLowerCase()} yet.`}
              </p>
            ) : (
              <ol className="divide-y divide-[#E5E2DA]">
                {rankedTrendingArticles.slice(0, 6).map((article, index) => {
                  const periodViews = getPeriodViews(article, trendingPeriod);
                  return (
                    <li key={article.id} className="py-3 first:pt-1 last:pb-1">
                      <button
                        type="button"
                        onClick={() => onSelectArticle(article)}
                        className="group flex w-full items-start gap-3 text-left cursor-pointer"
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#FDF1F1] font-[Inter,sans-serif] text-xs font-bold text-[#C62828]">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="text-[11px] font-bold text-[#C62828]">
                            {pickText(article.categoryLabel)}
                          </span>
                          <h3 className="hindi-headline mt-0.5 text-[15px] font-semibold text-[#252525] group-hover:text-[#C62828]">
                            {pickText(article.title)}
                          </h3>
                          <div className="mt-1 flex flex-wrap items-center gap-2.5 text-[11px] text-[#6B6B6B]">
                            <span>{pickText(article.publishedAt)}</span>
                            <span className="inline-flex items-center gap-1 font-[Inter,sans-serif] font-semibold text-[#4A4A4A]">
                              <Eye className="h-3 w-3 text-[#C62828]" />
                              {periodViews} {isHi ? 'व्यूज़' : periodViews === 1 ? 'view' : 'views'}
                            </span>
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          {/* Editorial Workflow Transparency Box */}
          <div className="mt-5 rounded-md border border-[#E5E2DA] bg-[#F3F1EC] p-4">
            <p className="text-xs font-bold uppercase tracking-wide text-[#C62828]">
              {t.trustedJournalismTag}
            </p>
            <h3 className="hindi-headline mt-1 text-base font-bold text-[#252525]">
              {t.trustedJournalismHeading}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4A4A4A]">
              {t.trustedJournalismBody}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
