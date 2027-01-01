import { createContext, useContext, useState, useEffect } from 'react';
import { pt } from '../i18n/pt';
import { en } from '../i18n/en';
import { translateNativeText } from '../i18n/nativeI18n';

export type Language = 'pt' | 'en' | 'es' | 'fr' | 'ar' | 'zh';
export const SUPPORTED_LANGUAGES: Array<{code:Language;label:string;nativeLabel:string}> = [
  { code: 'pt', label: 'Português (Angola)', nativeLabel: 'Português' },
  { code: 'en', label: 'English', nativeLabel: 'English' },
  { code: 'es', label: 'Español', nativeLabel: 'Español' },
  { code: 'fr', label: 'Français', nativeLabel: 'Français' },
  { code: 'ar', label: 'العربية', nativeLabel: 'العربية' },
  { code: 'zh', label: '中文', nativeLabel: '中文' },
];
type Translations = typeof pt;

const isLanguage = (value: string | null): value is Language =>
  Boolean(value && SUPPORTED_LANGUAGES.some(item => item.code === value));

const LanguageContext = createContext<{
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof Translations) => string;
}>({
  language: 'pt',
  setLanguage: () => {},
  t: (key) => pt[key] || key,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem('lang');
    return isLanguage(stored) ? stored : 'pt';
  });

  const translations = language === 'en' ? en : pt;

  const setLanguage = (lang: Language) => {
    const selected = isLanguage(lang) ? lang : 'pt';
    setLanguageState(selected);
    localStorage.setItem('lang', selected);
    document.documentElement.lang = selected;
    document.documentElement.dir = selected === 'ar' ? 'rtl' : 'ltr';
  };

  const t = (key: keyof Translations) => {
    const base = translations[key] || pt[key] || String(key);
    if (language === 'pt' || language === 'en') return base;
    return translateNativeText(base, language) || base;
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useT = () => {
  const ctx = useContext(LanguageContext);
  const fn = ((key: keyof Translations) => ctx.t(key)) as ((key: keyof Translations) => string) & {
    t: (key: keyof Translations) => string;
    language: Language;
    setLanguage: (lang: Language) => void;
  };
  fn.t = ctx.t;
  fn.language = ctx.language;
  fn.setLanguage = ctx.setLanguage;
  return fn;
};
