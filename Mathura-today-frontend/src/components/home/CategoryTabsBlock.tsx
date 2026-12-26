import { useState } from 'react';
import { useLanguage } from '../../context/language-context';
import { NEWS_CATEGORIES } from '../../data/mockNews';
import type { NewsArticle, NewsCategoryId } from '../../types/news';
import { NewsCard } from '../ui/NewsCard';
import { SectionHeading } from '../ui/SectionHeading';

const SECTION_TAB_IDS: NewsCategoryId[] = [
  'politics',
  'sports',
  'education',
  'business',
  'technology',
  'entertainment',
];

interface CategoryTabsBlockProps {
  articles: NewsArticle[];
  onSelectArticle: (article: NewsArticle) => void;
  onOpenCategory: (categoryId: NewsCategoryId) => void;
}

/**
 * Interactive tabbed category showcase covering Politics, Sports, Education, Business, Technology, and Entertainment.
 */
export function CategoryTabsBlock({
  articles,
  onSelectArticle,
  onOpenCategory,
}: CategoryTabsBlockProps) {
  const { language, pickText, t } = useLanguage();
  const [selectedTab, setSelectedTab] = useState<NewsCategoryId>('politics');

  const tabs = SECTION_TAB_IDS.map((id) => {
    const meta = NEWS_CATEGORIES.find((c) => c.id === id);
    return {
      id,
      label: meta ? pickText(meta.label) : id,
    };
  });

  const tabArticles = articles.filter((item) => item.categoryId === selectedTab);
  const currentTabMeta = tabs.find((tab) => tab.id === selectedTab);
  const actionLabel = currentTabMeta
    ? language === 'hi'
      ? `${currentTabMeta.label} ${t.allNewsSuffix}`
      : `All ${currentTabMeta.label} ${t.allNewsSuffix}`
    : undefined;

  return (
    <section className="py-5 sm:py-6" aria-label={t.moreCategoriesTitle}>
      <SectionHeading
        title={t.moreCategoriesTitle}
        subtitle={t.moreCategoriesSubtitle}
        actionLabel={actionLabel}
        onAction={() => onOpenCategory(selectedTab)}
      />

      {/* Category Filter Tabs */}
      <div
        role="tablist"
        aria-label={t.chooseCategoryLabel}
        className="no-scrollbar mb-5 flex items-center gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tab) => {
          const isActive = tab.id === selectedTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSelectedTab(tab.id)}
              className={`shrink-0 rounded-md border px-4 py-1.5 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#C62828] bg-[#C62828] text-white'
                  : 'border-[#E5E2DA] bg-white text-[#252525] hover:border-[#C62828]/50 hover:text-[#C62828]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Category Articles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {tabArticles.map((article) => (
          <NewsCard
            key={article.id}
            article={article}
            variant="grid"
            onSelect={onSelectArticle}
          />
        ))}
      </div>
    </section>
  );
}
