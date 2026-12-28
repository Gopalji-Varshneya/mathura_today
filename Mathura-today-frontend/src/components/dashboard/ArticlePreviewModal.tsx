import { MapPin, User, X } from 'lucide-react';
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

  if (!article) return null;

  const category = categories.find((c) => c.id === article.categoryId);
  const categoryLabel = category ? pickText(category.label) : article.categoryId;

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
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="rounded p-1 text-[#4A4A4A] hover:bg-[#E5E2DA] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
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
