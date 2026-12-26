import { createContext, useContext } from 'react';
import { UI_TRANSLATIONS } from '../data/translations';
import type { BilingualText, Language } from '../types/news';

export interface LanguageContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof UI_TRANSLATIONS)[Language];
  pickText: (value: BilingualText) => string;
}

export const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Access current Daily Bharat UI language ('hi' | 'en'), translation dictionary, and bilingual text helper.
 */
export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
