import { ChevronRight } from 'lucide-react';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  accentColor?: 'red' | 'dark';
}

/**
 * Newspaper-style section header with a bold vertical/bottom red rule and optional action button.
 */
export function SectionHeading({
  title,
  subtitle,
  actionLabel,
  onAction,
  accentColor = 'red',
}: SectionHeadingProps) {
  const ruleClass = accentColor === 'red' ? 'bg-[#C62828]' : 'bg-[#252525]';

  return (
    <div className="mb-4 flex items-end justify-between border-b-2 border-[#E5E2DA] pb-2.5">
      <div className="flex items-start gap-2.5">
        <span className={`mt-1 h-6 w-1.5 shrink-0 rounded-xs ${ruleClass}`} aria-hidden="true" />
        <div>
          <h2 className="hindi-headline text-xl font-bold text-[#252525] sm:text-2xl">{title}</h2>
          {subtitle ? <p className="mt-0.5 text-xs text-[#6B6B6B] sm:text-sm">{subtitle}</p> : null}
        </div>
      </div>

      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#C62828] hover:text-[#9E1C1C] cursor-pointer sm:text-sm"
        >
          <span>{actionLabel}</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}
