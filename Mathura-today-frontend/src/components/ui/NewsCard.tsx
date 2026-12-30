import { Clock, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle } from '../../types/news';
import { Badge } from './Badge';

interface NewsCardProps {
  article: NewsArticle;
  variant?: 'featured' | 'grid' | 'horizontal' | 'compact';
  onSelect: (article: NewsArticle) => void;
}

/**
 * Reusable news story card supporting lead featured, standard grid, horizontal list, and compact rail layouts.
 */
export function NewsCard({ article, variant = 'grid', onSelect }: NewsCardProps) {
  const { pickText, t } = useLanguage();

  const title = pickText(article.title);
  const summary = pickText(article.summary);
  const categoryLabel = pickText(article.categoryLabel);
  const region = article.region ? pickText(article.region) : undefined;
  const authorName = pickText(article.authorName);
  const publishedAt = pickText(article.publishedAt);
  const readTime = pickText(article.readTime);

  if (variant === 'featured') {
    return (
      <article
        onClick={() => onSelect(article)}
        className="group cursor-pointer overflow-hidden rounded-md border border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.06)] transition-colors hover:border-[#C62828]/40"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F3F1EC]">
          <img
            src={article.imageUrl}
            alt={title}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
          <div className="absolute left-3 top-3 flex items-center gap-2">
            <Badge variant="brand">{categoryLabel}</Badge>
            {article.isBreaking ? <Badge variant="breaking">{t.breakingTag}</Badge> : null}
          </div>
        </div>
        <div className="p-3.5 sm:p-5">
          <h1 className="hindi-headline text-xl font-bold text-[#252525] group-hover:text-[#C62828] sm:text-[28px]">
            {title}
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#4A4A4A] sm:text-base">{summary}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E2DA] pt-3 text-xs text-[#6B6B6B]">
            <div className="flex items-center gap-3">
              {region ? (
                <span className="inline-flex items-center gap-1 font-medium text-[#252525]">
                  <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                  {region}
                </span>
              ) : null}
              <span>
                {t.reportPrefix} {authorName}
              </span>
            </div>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {publishedAt} · {readTime}
            </span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article
        onClick={() => onSelect(article)}
        className="group flex cursor-pointer gap-3.5 rounded-md border border-[#E5E2DA] bg-white p-3 shadow-[0_1px_2px_rgba(37,37,37,0.04)] transition-colors hover:border-[#C62828]/40"
      >
        <div className="h-20 w-24 shrink-0 overflow-hidden rounded bg-[#F3F1EC] sm:h-24 sm:w-32">
          <img
            src={article.imageUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#C62828]">{categoryLabel}</span>
              {region ? <span className="text-[11px] text-[#6B6B6B]">• {region}</span> : null}
            </div>
            <h3 className="hindi-headline line-clamp-2 text-[15px] font-bold text-[#252525] group-hover:text-[#C62828] sm:text-base">
              {title}
            </h3>
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-[#6B6B6B]">
            <Clock className="h-3 w-3" />
            <span>{publishedAt}</span>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article
        onClick={() => onSelect(article)}
        className="group cursor-pointer border-b border-[#E5E2DA] py-3 last:border-b-0"
      >
        <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-[#C62828]">{categoryLabel}</span>
          <span className="text-[#6B6B6B]">{publishedAt}</span>
        </div>
        <h3 className="hindi-headline text-[15px] font-semibold text-[#252525] group-hover:text-[#C62828]">
          {title}
        </h3>
      </article>
    );
  }

  return (
    <article
      onClick={() => onSelect(article)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-md border border-[#E5E2DA] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.06)] transition-colors hover:border-[#C62828]/40"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F3F1EC]">
        <img
          src={article.imageUrl}
          alt={title}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        <span className="absolute left-2.5 top-2.5 rounded bg-[#C62828] px-2 py-0.5 text-[11px] font-semibold text-white">
          {categoryLabel}
        </span>
      </div>
      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <h3 className="hindi-headline line-clamp-2 text-base font-bold text-[#252525] group-hover:text-[#C62828]">
            {title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#555555]">{summary}</p>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-[#E5E2DA] pt-2 text-[11px] text-[#6B6B6B]">
          <span>{region ?? authorName}</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {publishedAt}
          </span>
        </div>
      </div>
    </article>
  );
}
