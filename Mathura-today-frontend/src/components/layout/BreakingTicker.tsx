import { ChevronLeft, ChevronRight, Pause, Play, Radio } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { NewsArticle } from '../../types/news';

interface BreakingTickerProps {
  articles: NewsArticle[];
  onSelectArticle: (article: NewsArticle) => void;
}

/**
 * Live breaking news ticker bar with pause/play and headline stepping controls.
 */
export function BreakingTicker({ articles, onSelectArticle }: BreakingTickerProps) {
  const { pickText, t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const safeArticles = articles.length > 0 ? articles : [];

  useEffect(() => {
    if (isPaused || safeArticles.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % safeArticles.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [isPaused, safeArticles.length]);

  if (safeArticles.length === 0) return null;

  const current = safeArticles[activeIndex % safeArticles.length];
  const headline = pickText(current.title);

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + safeArticles.length) % safeArticles.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % safeArticles.length);
  };

  return (
    <div className="border-b border-[#E5E2DA] bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded bg-[#C62828] px-2.5 py-1 text-xs font-bold text-white">
            <Radio className="h-3.5 w-3.5" />
            <span>{t.breakingNews}</span>
          </span>

          <button
            type="button"
            onClick={() => onSelectArticle(current)}
            className="truncate text-left text-sm font-semibold text-[#252525] hover:text-[#C62828] cursor-pointer"
            title={headline}
          >
            {headline}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handlePrev}
            aria-label={t.prevStory}
            className="rounded border border-[#E5E2DA] p-1 text-[#4A4A4A] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsPaused((p) => !p)}
            aria-label={isPaused ? t.playTicker : t.pauseTicker}
            className="rounded border border-[#E5E2DA] p-1 text-[#4A4A4A] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label={t.nextStory}
            className="rounded border border-[#E5E2DA] p-1 text-[#4A4A4A] hover:border-[#C62828] hover:text-[#C62828] cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
