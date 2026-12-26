import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'brand' | 'neutral' | 'outline' | 'breaking';
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  brand: 'bg-[#C62828] text-white',
  breaking: 'bg-[#C62828] text-white font-bold tracking-wide',
  neutral: 'bg-[#F3F1EC] text-[#252525] border border-[#E5E2DA]',
  outline: 'bg-white text-[#C62828] border border-[#C62828]/40',
};

/**
 * Editorial category or status badge styled for Indian newspaper layouts.
 */
export function Badge({ children, variant = 'brand', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-semibold leading-snug ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
