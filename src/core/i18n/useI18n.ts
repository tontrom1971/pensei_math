import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { translations, Language } from './translations';

interface I18nStore {
  lang: Language;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  t: (key: keyof typeof translations.th, params?: Record<string, string | number>) => string;
}

export const useI18n = create<I18nStore>()(
  persist(
    (set, get) => ({
      lang: 'th',
      setLanguage: (lang) => set({ lang }),
      toggleLanguage: () => set((state) => ({ lang: state.lang === 'th' ? 'en' : 'th' })),
      t: (key, params) => {
        const lang = get().lang;
        let text = (translations[lang] && translations[lang][key]) || translations.th[key] || String(key);
        if (params) {
          Object.entries(params).forEach(([paramKey, paramVal]) => {
            text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(paramVal));
          });
        }
        return text;
      }
    }),
    {
      name: 'pensei_math_lang'
    }
  )
);
