import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { UI_TRANSLATIONS } from '../data/translations';
import type { BilingualText, Language } from '../types/news';
import { LanguageContext } from './language-context';

const STORAGE_KEY = 'daily_bharat_language';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'hi';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'hi' || saved === 'en') return saved;
  } catch {
    // Ignore storage read restrictions
  }
  return 'hi';
}

interface LanguageProviderProps {
  children: ReactNode;
}

/**
 * Global bilingual state provider preserving Hindi (default) or English across all routes.
 */
export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  const setLanguage = useCallback((nextLang: Language) => {
    setLanguageState(nextLang);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage write restrictions
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = UI_TRANSLATIONS[language].pageTitle;
  }, [language]);

  const pickText = useCallback(
    (value: BilingualText) => value[language],
    [language],
  );

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t: UI_TRANSLATIONS[language],
      pickText,
    }),
    [language, setLanguage, pickText],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
