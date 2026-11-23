import React from 'react';
import { useI18n } from '../../core/i18n/useI18n';

export const LanguageToggle: React.FC = () => {
  const { lang, setLanguage } = useI18n();

  return (
    <div className="flex items-center bg-slate-100 p-1 rounded-full border border-slate-200 shadow-inner">
      <button
        onClick={() => setLanguage('th')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
          lang === 'th'
            ? 'bg-white text-sky-800 shadow-sm scale-105'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span>🇹🇭</span>
        <span>ไทย</span>
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all ${
          lang === 'en'
            ? 'bg-white text-sky-800 shadow-sm scale-105'
            : 'text-slate-500 hover:text-slate-800'
        }`}
      >
        <span>🇬🇧</span>
        <span>EN</span>
      </button>
    </div>
  );
};
