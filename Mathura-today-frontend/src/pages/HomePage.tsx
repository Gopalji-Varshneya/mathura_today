import { SearchX, X } from 'lucide-react';
import { useMemo } from 'react';
import { CategoryNewsSection } from '../components/home/CategoryNewsSection';
import { CategoryTabsBlock } from '../components/home/CategoryTabsBlock';
import { HeroSection } from '../components/home/HeroSection';
import { PhotoGallerySection } from '../components/home/PhotoGallerySection';
import { VideoSection } from '../components/home/VideoSection';
import { Button } from '../components/ui/Button';
import { NewsCard } from '../components/ui/NewsCard';
import { SectionHeading } from '../components/ui/SectionHeading';
import { useLanguage } from '../context/language-context';
import { useNewsroom } from '../context/newsroom-context';
import {
  EDITIONS,
  PHOTO_GALLERY,
  VIDEO_BULLETINS,
} from '../data/mockNews';
import type { EditionId, NewsArticle, NewsCategoryId, NewsroomArticle } from '../types/news';

interface HomePageProps {
  activeCategory: NewsCategoryId | 'all';
  onSelectCategory: (category: NewsCategoryId | 'all') => void;
  selectedEdition: EditionId;
  onResetEdition: () => void;
  searchQuery: string;
  onClearSearch: () => void;
  onSelectArticle: (article: NewsArticle) => void;
}

/**
 * Complete responsive Daily Bharat homepage with bilingual Hindi/English support across all sections.
 */
export function HomePage({
  activeCategory,
  onSelectCategory,
  selectedEdition,
  onResetEdition,
  searchQuery,
  onClearSearch,
  onSelectArticle,
}: HomePageProps) {
  const { pickText, t } = useLanguage();
  const { articles: workflowArticles, categories, isPublicLoading } = useNewsroom();
  const trimmedSearch = searchQuery.trim().toLowerCase();

  // Merge finally published newsroom articles (approved by Super Admin) at the top of the public feed
  const allPublicArticles = useMemo(() => {
    const publishedFromNewsroom: NewsArticle[] = workflowArticles
      .filter((item: NewsroomArticle) => item.status === 'Published')
      .map((item: NewsroomArticle) => {
        const catMeta = categories.find((c) => c.id === item.categoryId);
        const categoryLabel = catMeta
          ? catMeta.label
          : { hi: item.categoryId, en: item.categoryId };
        const paragraphs = item.content
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean);

        return {
          id: item.id,
          slug: item.id,
          title: { hi: item.headline, en: item.headline },
          subtitle: { hi: item.shortDescription, en: item.shortDescription },
          summary: { hi: item.shortDescription, en: item.shortDescription },
          content: {
            hi: paragraphs.length > 0 ? paragraphs : [item.content],
            en: paragraphs.length > 0 ? paragraphs : [item.content],
          },
          categoryId: item.categoryId,
          categoryLabel,
          region: { hi: item.city || item.state, en: item.city || item.state },
          imageUrl: item.featuredImage || '/images/news-national.jpg',
          imageCaption: { hi: item.headline, en: item.headline },
          additionalImages: item.additionalImages,
          videoUrl: item.videoUrl,
          sourceLinks: item.sourceLinks,
          authorName: { hi: item.authorName, en: item.authorName },
          authorRole: { hi: 'संवाददाता', en: 'Correspondent' },
          publishedAt: {
            hi: item.publishedAt ?? item.updatedAt,
            en: item.publishedAt ?? item.updatedAt,
          },
          readTime: { hi: '2 मिनट', en: '2 min read' },
          isTrending: true,
          status: 'published',
        };
      });

    return publishedFromNewsroom;
  }, [workflowArticles, categories]);

  // Filter by regional edition using language-independent EditionId
  const editionFilteredArticles = useMemo(() => {
    if (selectedEdition === 'all') return allPublicArticles;
    if (selectedEdition === 'up') {
      return allPublicArticles.filter(
        (a) =>
          a.categoryId === 'uttar-pradesh' ||
          ['Lucknow', 'Varanasi', 'Prayagraj', 'Delhi-NCR', 'गोरखपुर', 'कानपुर', 'लखनऊ'].includes(
            a.region?.en ?? '',
          ),
      );
    }
    if (selectedEdition === 'delhi-ncr') {
      return allPublicArticles.filter((a) =>
        ['New Delhi', 'Delhi-NCR'].includes(a.region?.en ?? ''),
      );
    }
    return allPublicArticles.filter(
      (a) =>
        a.categoryId === 'national' ||
        a.categoryId === 'international' ||
        a.region?.en === 'National',
    );
  }, [allPublicArticles, selectedEdition]);

  // Live bilingual search across both Hindi and English titles, summaries, regions, and categories
  const searchResults = useMemo(() => {
    if (!trimmedSearch) return [];
    return allPublicArticles.filter((a) => {
      const haystack = [
        a.title.hi,
        a.title.en,
        a.summary.hi,
        a.summary.en,
        a.categoryLabel.hi,
        a.categoryLabel.en,
        a.region?.hi ?? '',
        a.region?.en ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(trimmedSearch);
    });
  }, [allPublicArticles, trimmedSearch]);

  // Single-category filtered view when user selects a category in top nav
  const categoryFilteredArticles = useMemo(() => {
    if (activeCategory === 'all') return [];
    return allPublicArticles.filter((a) => a.categoryId === activeCategory);
  }, [allPublicArticles, activeCategory]);

  const activeCategoryMeta = categories.find((c) => c.id === activeCategory);
  const activeEditionMeta = EDITIONS.find((e) => e.id === selectedEdition);

  // Search view
  if (trimmedSearch) {
    return (
      <section id="news-feed-start" className="py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4">
          <div>
            <h1 className="hindi-headline text-xl font-bold text-[#252525]">
              {t.searchResultsPrefix} &ldquo;{searchQuery}&rdquo;
            </h1>
            <p className="text-xs text-[#6B6B6B]">{t.searchCountText(searchResults.length)}</p>
          </div>
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            <X className="h-4 w-4" />
            {t.clearSearch}
          </Button>
        </div>

        {searchResults.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-md border border-[#E5E2DA] bg-white px-6 py-12 text-center">
            <SearchX className="h-10 w-10 text-[#C62828]" />
            <h2 className="hindi-headline mt-3 text-lg font-bold text-[#252525]">
              {t.noSearchResultsTitle}
            </h2>
            <p className="mt-1 max-w-md text-sm text-[#6B6B6B]">{t.noSearchResultsBody}</p>
            <Button variant="primary" size="sm" className="mt-4" onClick={onClearSearch}>
              {t.viewAllNews}
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {searchResults.map((article) => (
              <NewsCard
                key={article.id}
                article={article}
                variant="grid"
                onSelect={onSelectArticle}
              />
            ))}
          </div>
        )}
      </section>
    );
  }

  // Category-specific view
  if (activeCategory !== 'all' && activeCategoryMeta) {
    return (
      <section id="news-feed-start" className="py-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#E5E2DA] bg-white p-4">
          <div>
            <span className="text-xs font-bold text-[#C62828]">{t.categoryNewsEyebrow}</span>
            <h1 className="hindi-headline text-2xl font-bold text-[#252525]">
              {pickText(activeCategoryMeta.label)}
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={() => onSelectCategory('all')}>
            {t.viewAllMainNews}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryFilteredArticles.map((article) => (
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

  // Default Full Newspaper Homepage
  const featuredArticle =
    editionFilteredArticles.find((a) => a.isFeatured) ??
    editionFilteredArticles[0] ??
    allPublicArticles[0];
  const latestArticles = featuredArticle
    ? editionFilteredArticles.filter((a) => a.id !== featuredArticle.id)
    : [];
  const trendingArticles = allPublicArticles.filter((a) => a.isTrending);
  const upAndLocalArticles = allPublicArticles.filter((a) => a.categoryId === 'uttar-pradesh');
  const nationalAndIntlArticles = allPublicArticles
    .filter(
      (a) =>
        a.categoryId === 'national' ||
        a.categoryId === 'international' ||
        a.categoryId === 'politics',
    )
    .slice(0, 3);

  return (
    <div id="news-feed-start">
      {selectedEdition !== 'all' && activeEditionMeta ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#C62828]/30 bg-[#FDF1F1] px-4 py-2.5 text-sm">
          <p className="font-semibold text-[#252525]">
            {t.activeEditionPrefix}{' '}
            <span className="text-[#C62828]">{pickText(activeEditionMeta.label)}</span>
          </p>
          <button
            type="button"
            onClick={onResetEdition}
            className="text-xs font-bold text-[#C62828] hover:underline cursor-pointer"
          >
            {t.viewAllEditions}
          </button>
        </div>
      ) : null}

      {/* Hero: Featured + Latest + Trending */}
      <HeroSection
        featuredArticle={featuredArticle}
        isLoading={isPublicLoading}
        latestArticles={latestArticles}
        trendingArticles={trendingArticles}
        onSelectArticle={onSelectArticle}
        onViewAllLatest={() => {
          const el = document.getElementById('up-local-section');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Uttar Pradesh & Local News */}
      <div id="up-local-section" className="border-t border-[#E5E2DA]">
        <CategoryNewsSection
          title={t.upSectionTitle}
          subtitle={t.upSectionSubtitle}
          articles={upAndLocalArticles}
          onSelectArticle={onSelectArticle}
          onViewMore={() => onSelectCategory('uttar-pradesh')}
          columns={3}
        />
      </div>

      {/* National & International News */}
      <div className="border-t border-[#E5E2DA]">
        <CategoryNewsSection
          title={t.nationalSectionTitle}
          subtitle={t.nationalSectionSubtitle}
          articles={nationalAndIntlArticles}
          onSelectArticle={onSelectArticle}
          onViewMore={() => onSelectCategory('national')}
          columns={3}
        />
      </div>

      {/* Politics, Sports, Education, Business, Technology, Entertainment Tabs */}
      <div className="border-t border-[#E5E2DA]">
        <CategoryTabsBlock
          articles={allPublicArticles}
          onSelectArticle={onSelectArticle}
          onOpenCategory={(cat) => onSelectCategory(cat)}
        />
      </div>

      {/* Video Bulletins */}
      <div className="border-t border-[#E5E2DA]">
        <VideoSection videos={VIDEO_BULLETINS} />
      </div>

      {/* Photo Gallery */}
      <div className="border-t border-[#E5E2DA]">
        <PhotoGallerySection items={PHOTO_GALLERY} />
      </div>

      {/* Newsroom Callout */}
      <section className="my-4 rounded-md border border-[#E5E2DA] bg-white p-5 shadow-[0_1px_3px_rgba(37,37,37,0.05)] sm:p-6">
        <SectionHeading
          title={t.newsroomCalloutTitle}
          subtitle={t.newsroomCalloutSubtitle}
        />
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <p className="max-w-2xl text-sm text-[#4A4A4A]">{t.newsroomCalloutBody}</p>
          <Button variant="primary" onClick={() => onSelectCategory('uttar-pradesh')}>
            {t.readStateNewsCta}
          </Button>
        </div>
      </section>
    </div>
  );
}
