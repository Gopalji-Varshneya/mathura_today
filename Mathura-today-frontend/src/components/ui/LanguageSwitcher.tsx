import { Check, ChevronDown, Languages } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/language-context';
import type { Language } from '../../types/news';

interface LanguageOption {
  code: Language;
  label: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'hi', label: 'हिंदी' },
  { code: 'en', label: 'English' },
];

interface LanguageSwitcherProps {
  className?: string;
  align?: 'left' | 'right';
}

/**
 * Compact bilingual dropdown switcher using Lucide's Languages icon,
 * styled to match Daily Bharat's red-and-white newspaper header.
 */
export function LanguageSwitcher({ className = '', align = 'right' }: LanguageSwitcherProps) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentOption = LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const handleSelect = (code: Language) => {
    setLanguage(code);
    setOpen(false);
  };

  const alignClass = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t.switchLanguageAria}
        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
          open
            ? 'border-[#C62828] bg-[#FDF1F1] text-[#C62828]'
            : 'border-[#D0CCC2] bg-white text-[#252525] hover:border-[#C62828] hover:text-[#C62828]'
        }`}
      >
        <Languages className="h-4 w-4 text-[#C62828]" />
        <span>{currentOption.label}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <ul
          role="listbox"
          aria-label={t.languageLabel}
          className={`absolute ${alignClass} z-50 mt-1.5 w-36 overflow-hidden rounded-md border border-[#E5E2DA] bg-white py-1 shadow-[0_4px_12px_rgba(37,37,37,0.12)]`}
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.code === language;
            return (
              <li key={option.code} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => handleSelect(option.code)}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-xs font-semibold transition-colors cursor-pointer sm:text-sm ${
                    isSelected
                      ? 'bg-[#FDF1F1] text-[#C62828]'
                      : 'text-[#252525] hover:bg-[#FAFAF8] hover:text-[#C62828]'
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected ? <Check className="h-3.5 w-3.5 text-[#C62828]" /> : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
