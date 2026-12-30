import type { ReactNode } from 'react';

export interface StatItem {
  label: string;
  value: number | string;
  icon: ReactNode;
  accent?: 'red' | 'charcoal' | 'amber' | 'emerald';
}

const ACCENT_MAP: Record<NonNullable<StatItem['accent']>, string> = {
  red: 'bg-[#FDF1F1] text-[#C62828]',
  charcoal: 'bg-[#F3F1EC] text-[#252525]',
  amber: 'bg-amber-50 text-amber-800',
  emerald: 'bg-emerald-50 text-emerald-700',
};

/**
 * Clean 4-card statistics strip for newsroom dashboards.
 */
export function StatsGrid({ items }: { items: StatItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map((item) => (
        <div
          key={item.label}
          className="flex items-center justify-between gap-2 rounded-md border border-[#E5E2DA] bg-white p-3 shadow-[0_1px_2px_rgba(37,37,37,0.04)] sm:p-4"
        >
          <div className="min-w-0">
            <p className="truncate text-[11px] font-semibold text-[#595959] sm:text-xs">{item.label}</p>
            <p className="mt-1 font-[Inter,sans-serif] text-xl font-bold text-[#252525] sm:text-2xl">
              {item.value}
            </p>
          </div>
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md sm:h-10 sm:w-10 ${
              ACCENT_MAP[item.accent ?? 'red']
            }`}
          >
            {item.icon}
          </span>
        </div>
      ))}
    </div>
  );
}
