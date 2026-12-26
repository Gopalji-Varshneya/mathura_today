import type { ReactNode } from 'react';
import { NEWS_ARTICLES } from '../../data/mockNews';
import type { EditionId, NewsArticle, NewsCategoryId } from '../../types/news';
import { BreakingTicker } from './BreakingTicker';
import { Footer } from './Footer';
import { Header } from './Header';
import { TopUtilityBar } from './TopUtilityBar';

interface PublicLayoutProps {
  children: ReactNode;
  selectedEdition: EditionId;
  onEditionChange: (edition: EditionId) => void;
  activeCategory: NewsCategoryId | 'all';
  onSelectCategory: (category: NewsCategoryId | 'all') => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSelectBreakingArticle: (article: NewsArticle) => void;
}

/**
 * Shared public newspaper layout shell combining utility strip, masthead, category nav, breaking ticker, main body, and footer.
 */
export function PublicLayout({
  children,
  selectedEdition,
  onEditionChange,
  activeCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSelectBreakingArticle,
}: PublicLayoutProps) {
  const breakingArticles = NEWS_ARTICLES.filter((a) => a.isBreaking);

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAF8] text-[#252525]">
      <TopUtilityBar selectedEdition={selectedEdition} onEditionChange={onEditionChange} />
      <Header
        activeCategory={activeCategory}
        onSelectCategory={onSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
      />
      <BreakingTicker articles={breakingArticles} onSelectArticle={onSelectBreakingArticle} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-6">{children}</main>
      <Footer onSelectCategory={onSelectCategory} />
    </div>
  );
}
