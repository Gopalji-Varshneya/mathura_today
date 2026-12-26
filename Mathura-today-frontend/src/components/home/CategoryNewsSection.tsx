import { useLanguage } from '../../context/language-context';
import type { NewsArticle } from '../../types/news';
import { NewsCard } from '../ui/NewsCard';
import { SectionHeading } from '../ui/SectionHeading';

interface CategoryNewsSectionProps {
  title: string;
  subtitle?: string;
  articles: NewsArticle[];
  onSelectArticle: (article: NewsArticle) => void;
  onViewMore?: () => void;
  columns?: 2 | 3;
}

/**
 * Reusable editorial grid section for regional (Uttar Pradesh) and National/International blocks.
 */
export function CategoryNewsSection({
  title,
  subtitle,
  articles,
  onSelectArticle,
  onViewMore,
  columns = 3,
}: CategoryNewsSectionProps) {
  const { t } = useLanguage();

  if (articles.length === 0) return null;

  const gridClass =
    columns === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section className="py-5 sm:py-6">
      <SectionHeading
        title={title}
        subtitle={subtitle}
        actionLabel={onViewMore ? t.readMore : undefined}
        onAction={onViewMore}
      />
      <div className={`grid gap-4 ${gridClass}`}>
        {articles.map((article) => (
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
