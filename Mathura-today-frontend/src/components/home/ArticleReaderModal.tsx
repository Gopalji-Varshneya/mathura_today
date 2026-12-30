import { Check, Clock, Copy, MapPin, MessageCircle, Share2, User, X } from 'lucide-react';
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
  const isHi = language === 'hi';
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  if (!article) return null;

  const title = pickText(article.title);
  const subtitle = pickText(article.subtitle);
  const paragraphs = article.content[language];
  const shareUrl = `${window.location.origin}/?article=${encodeURIComponent(article.id)}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title} — Mathura Today\n${shareUrl}`)}`;

  const copyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleShare = async () => {
    setShareOpen((prev) => !prev);
    await copyShareLink();
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${title} — Mathura Today`,
          text: subtitle || title,
          url: shareUrl,
        });
      } catch {
        // User dismissed native share sheet; inline share bar remains visible with copied link
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/65 p-2 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-reader-title"
      onClick={onClose}
    >
      <article
        className="my-2 w-full max-w-3xl overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-xl sm:my-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DA] bg-[#FAFAF8] px-3 py-2.5 sm:px-6 sm:py-3">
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
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Share2 className="h-3.5 w-3.5" />}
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

        {shareOpen ? (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DA] bg-[#FDF1F1]/70 px-4 py-2.5 text-xs sm:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <span className="shrink-0 font-bold text-[#252525]">
                {isHi ? 'शेयर लिंक:' : 'Share Link:'}
              </span>
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.currentTarget.select()}
                className="min-w-0 flex-1 rounded border border-[#D0CCC2] bg-white px-2.5 py-1 font-[Inter,sans-serif] text-[11px] text-[#252525] focus:outline-none"
              />
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={copyShareLink}
                className="inline-flex items-center gap-1 rounded border border-[#D0CCC2] bg-white px-2.5 py-1 font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t.copiedLabel : isHi ? 'लिंक कॉपी करें' : 'Copy Link'}</span>
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded bg-[#25D366] px-2.5 py-1 font-semibold text-white hover:bg-[#1EB954]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        ) : null}

        <div className="p-3.5 sm:p-6">
          <h1
            id="article-reader-title"
            className="hindi-headline text-xl font-bold text-[#252525] sm:text-3xl"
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
