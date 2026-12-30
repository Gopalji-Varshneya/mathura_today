import { Check, MapPin, Share2, User, X } from 'lucide-react';
import { useState } from 'react';
import { useLanguage } from '../../context/language-context';
import { useNewsroom } from '../../context/newsroom-context';
import type { NewsroomArticle } from '../../types/news';
import { ArticleMediaBlock } from '../ui/ArticleMediaBlock';
import { WorkflowStatusBadge } from './StatusBadge';

interface ArticlePreviewModalProps {
  article: NewsroomArticle | null;
  onClose: () => void;
}

/**
 * Detailed editorial article preview modal displaying full text, featured & additional images,
 * video details, source links, and review feedback/rejection history.
 */
export function ArticlePreviewModal({ article, onClose }: ArticlePreviewModalProps) {
  const { language, pickText } = useLanguage();
  const isHi = language === 'hi';
  const { categories } = useNewsroom();
  const [copied, setCopied] = useState(false);

  if (!article) return null;

  const category = categories.find((c) => c.id === article.categoryId);
  const categoryLabel = category ? pickText(category.label) : article.categoryId;
  const shareUrl = `${window.location.origin}/?article=${encodeURIComponent(article.id)}`;

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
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
      aria-labelledby="preview-article-title"
      onClick={onClose}
    >
      <div
        className="my-4 w-full max-w-3xl overflow-hidden rounded-lg border border-[#E5E2DA] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E2DA] bg-[#FAFAF8] px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-[#C62828] px-2 py-0.5 text-xs font-bold text-white">
              {categoryLabel}
            </span>
            <WorkflowStatusBadge status={article.status} language={language} />
          </div>
          <div className="flex items-center gap-2">
            {article.status === 'Published' ? (
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1 rounded border border-[#D0CCC2] bg-white px-2.5 py-1 text-xs font-semibold text-[#252525] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-700" /> : <Share2 className="h-3.5 w-3.5" />}
                <span>{copied ? (isHi ? 'लिंक कॉपी हुआ' : 'Link Copied') : isHi ? 'शेयर लिंक कॉपी करें' : 'Copy Share Link'}</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close preview"
              className="rounded p-1 text-[#4A4A4A] hover:bg-[#E5E2DA] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-6">
          <h2
            id="preview-article-title"
            className="hindi-headline text-xl font-bold text-[#252525] sm:text-2xl"
          >
            {article.headline}
          </h2>
          <p className="text-sm font-medium text-[#4A4A4A]">{article.shortDescription}</p>

          <div className="flex flex-wrap items-center gap-4 border-y border-[#E5E2DA] py-2.5 text-xs text-[#595959]">
            <span className="inline-flex items-center gap-1 font-semibold text-[#252525]">
              <User className="h-3.5 w-3.5 text-[#C62828]" />
              {isHi ? 'रिपोर्टर:' : 'Reporter:'} {article.authorName}
            </span>
            {article.assignedEditorName ? (
              <span>
                {isHi ? 'संपादक:' : 'Editor:'} {article.assignedEditorName}
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#C62828]" />
              {article.city}, {article.state}
            </span>
            <span>
              {isHi ? 'अपडेट:' : 'Updated:'} {article.updatedAt}
            </span>
          </div>

          {article.editorFeedback ? (
            <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
              <strong>{isHi ? 'संपादक फीडबैक:' : 'Editor Feedback:'}</strong> {article.editorFeedback}
            </div>
          ) : null}

          {article.rejectionReason ? (
            <div className="rounded-md border border-[#C62828]/40 bg-[#FDF1F1] p-3 text-xs text-[#C62828]">
              <strong>{isHi ? 'अस्वीकृति कारण:' : 'Rejection Reason:'}</strong> {article.rejectionReason}
            </div>
          ) : null}

          {article.featuredImage ? (
            <div className="overflow-hidden rounded-md border border-[#E5E2DA] bg-[#F3F1EC]">
              <img
                src={article.featuredImage}
                alt={article.headline}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          ) : null}

          <div className="space-y-3 text-sm leading-relaxed text-[#252525] sm:text-base">
            {article.content
              .split(/\n\s*\n/)
              .filter(Boolean)
              .map((para, index) => (
                <p key={index}>{para}</p>
              ))}
          </div>

          <ArticleMediaBlock
            title={article.headline}
            additionalImages={article.additionalImages}
            videoUrl={article.videoUrl}
            sourceLinks={article.sourceLinks}
          />
        </div>
      </div>
    </div>
  );
}
