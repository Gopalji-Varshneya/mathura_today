import { Flame, TrendingUp } from 'lucide-react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle } from '../../types/news';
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

  return (
    <section className="py-5 sm:py-6" aria-label={t.latestNewsTitle}>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left & Center Column: Featured Story + Top Latest Cards */}
        <div className="space-y-5 lg:col-span-8">
          {featuredArticle ? (
            <NewsCard article={featuredArticle} variant="featured" onSelect={onSelectArticle} />
          ) : (
            <div className="rounded-md border border-[#E5E2DA] bg-white p-8 text-center shadow-[0_1px_3px_rgba(37,37,37,0.06)]">
              <p className="text-sm font-medium text-[#6B6B6B]">
                {isLoading
                  ? language === 'hi'
                    ? 'खबरें लोड हो रही हैं...'
                    : 'Loading news stories...'
                  : language === 'hi'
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
          </div>
        </div>

        {/* Right Rail: Trending News */}
        <aside className="lg:col-span-4">
          <div className="rounded-md border border-[#E5E2DA] bg-white p-4 shadow-[0_1px_3px_rgba(37,37,37,0.06)]">
            <div className="mb-3 flex items-center justify-between border-b-2 border-[#C62828] pb-2.5">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-[#C62828]" />
                <h2 className="hindi-headline text-lg font-bold text-[#252525]">
                  {t.trendingNewsTitle}
                </h2>
              </div>
              <TrendingUp className="h-4 w-4 text-[#6B6B6B]" />
            </div>

            {trendingArticles.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#6B6B6B]">
                {isLoading
                  ? language === 'hi'
                    ? 'ट्रेंडिंग खबरें लोड हो रही हैं...'
                    : 'Loading trending stories...'
                  : language === 'hi'
                    ? 'अभी कोई ट्रेंडिंग खबर नहीं है।'
                    : 'No trending stories yet.'}
              </p>
            ) : (
              <ol className="divide-y divide-[#E5E2DA]">
                {trendingArticles.slice(0, 6).map((article, index) => (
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
                        <p className="mt-1 text-[11px] text-[#6B6B6B]">
                          {pickText(article.publishedAt)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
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
