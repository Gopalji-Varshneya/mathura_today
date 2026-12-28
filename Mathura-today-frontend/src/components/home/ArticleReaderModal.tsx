import { Clock, MapPin, Share2, User, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle } from '../../types/news';
import { ArticleMediaBlock } from '../ui/ArticleMediaBlock';
import { Badge } from '../ui/Badge';

interface ArticleReaderModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

/**
 * Clean newspaper article reader modal supporting both Hindi and English article content.
 */
export function ArticleReaderModal({ article, onClose }: ArticleReaderModalProps) {
  const { language, pickText, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  if (!article) return null;

  const title = pickText(article.title);
  const subtitle = pickText(article.subtitle);
  const paragraphs = article.content[language];

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(`${title} — Mathura Today`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/65 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-reader-title"
      onClick={onClose}
    >
      <article
        className="my-4 w-full max-w-3xl overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#FAFAF8] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Badge variant="brand">{pickText(article.categoryLabel)}</Badge>
            {article.region ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#4A4A4A]">
                <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
                {pickText(article.region)}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1 rounded border border-[#D0CCC2] bg-white px-2.5 py-1 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>{copied ? t.copiedLabel : t.shareLabel}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeArticleLabel}
              className="rounded p-1 text-[#4A4A4A] hover:bg-[#E5E2DA] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <h1
            id="article-reader-title"
            className="hindi-headline text-2xl font-bold text-[#252525] sm:text-3xl"
          >
            {title}
          </h1>
          <p className="mt-2 text-base font-medium text-[#4A4A4A]">{subtitle}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 border-y border-[#E5E2DA] py-2.5 text-xs text-[#6B6B6B]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#252525]">
              <User className="h-3.5 w-3.5 text-[#C62828]" />
              {pickText(article.authorName)} ({pickText(article.authorRole)})
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {pickText(article.publishedAt)} · {t.readTimePrefix} {pickText(article.readTime)}
            </span>
          </div>

          <figure className="mt-4 overflow-hidden rounded-md border border-[#E5E2DA] bg-[#F3F1EC]">
            <img
              src={article.imageUrl}
              alt={title}
              className="aspect-[16/9] w-full object-cover"
            />
            <figcaption className="border-t border-[#E5E2DA] bg-[#FAFAF8] px-3 py-2 text-xs text-[#595959]">
              {pickText(article.imageCaption)}
            </figcaption>
          </figure>

          <div className="mt-5 space-y-4 text-base leading-[1.8] text-[#252525]">
            {paragraphs.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <ArticleMediaBlock
            title={title}
            additionalImages={article.additionalImages}
            videoUrl={article.videoUrl}
            sourceLinks={article.sourceLinks}
          />
        </div>
      </article>
    </div>
  );
}
