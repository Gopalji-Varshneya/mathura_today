import { ChevronDown, FilePenLine, Newspaper, UserPlus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/language-context';

interface RegistrationDropdownProps {
  className?: string;
  align?: 'left' | 'right';
  onNavigate?: () => void;
}

/**
 * Header Registration dropdown for Editor (/register/editor) and News Reporter (/register/reporter).
 * Super Admin uses unified Login only since there is strictly one Super Admin account.
 */
export function RegistrationDropdown({
  className = '',
  align = 'right',
  onNavigate,
}: RegistrationDropdownProps) {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  const options = [
    {
      path: '/register/editor',
      title: isHi ? 'संपादक (Editor) पंजीकरण' : 'Editor Registration',
      subtitle: isHi ? 'समीक्षा एवं संपादन डेस्क' : 'Editorial review & approval desk',
      icon: <FilePenLine className="h-4 w-4 text-[#C62828]" />,
    },
    {
      path: '/register/reporter',
      title: isHi ? 'न्यूज़ रिपोर्टर पंजीकरण' : 'News Reporter Registration',
      subtitle: isHi ? 'फील्ड रिपोर्टिंग व समाचार प्रेषण' : 'Field reporting & story submission',
      icon: <Newspaper className="h-4 w-4 text-[#C62828]" />,
    },
  ];

  const handleSelect = (path: string) => {
    setOpen(false);
    onNavigate?.();
    navigate(path);
  };

  const alignClass = align === 'left' ? 'left-0' : 'right-0';

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:px-3 sm:text-sm ${
          open
            ? 'border-[#C62828] bg-[#FDF1F1] text-[#C62828]'
            : 'border-[#C62828] bg-white text-[#C62828] hover:bg-[#FDF1F1]'
        }`}
      >
        <UserPlus className="h-4 w-4" />
        <span>{isHi ? 'पंजीकरण' : 'Register'}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open ? (
        <div
          role="menu"
          className={`absolute ${alignClass} z-50 mt-1.5 w-68 overflow-hidden rounded-md border border-[#E5E2DA] bg-white py-1.5 shadow-[0_4px_12px_rgba(37,37,37,0.14)]`}
        >
          <div className="border-b border-[#E5E2DA] px-3.5 py-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#6B6B6B]">
              {isHi ? 'भूमिका के अनुसार पंजीकरण चुनें' : 'Choose Registration Role'}
            </p>
          </div>
          {options.map((opt) => (
            <button
              key={opt.path}
              type="button"
              role="menuitem"
              onClick={() => handleSelect(opt.path)}
              className="flex w-full items-start gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-[#FDF1F1] cursor-pointer"
            >
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded bg-[#FAFAF8] border border-[#E5E2DA]">
                {opt.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-[#252525] sm:text-sm">
                  {opt.title}
                </span>
                <span className="block text-[11px] text-[#595959]">{opt.subtitle}</span>
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
