'use client';

import { useApp } from '@/context/AppContext';
import { useT } from '@/hooks/useTranslation';
import { Sun, Moon, Globe, Map } from 'lucide-react';

const localeLabels: Record<string, { label: string; flag: string }> = {
  fr: { label: 'FR', flag: '🇫🇷' },
  en: { label: 'EN', flag: '🇬🇧' },
  ar: { label: 'عر', flag: '🇲🇷' },
};

export default function Header() {
  const { theme, toggleTheme, locale, setLocale } = useApp();
  const t = useT();

  return (
    <header className="h-14 flex items-center justify-between px-4 border-b border-white/5 bg-white/80 dark:bg-slate-950/90 backdrop-blur-xl z-50 relative">
      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
          <Map size={16} className="text-white" />
        </div>
        <div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-base font-bold text-gray-900 dark:text-white tracking-tight">
              Stagi
            </span>
            <span className="text-sm font-bold text-gray-400 dark:text-gray-500">ستاجي</span>
          </div>
        </div>
      </div>

      {/* Tagline - hidden on mobile */}
      <p className="hidden md:block text-xs text-gray-500 dark:text-gray-400 absolute left-1/2 -translate-x-1/2">
        {t.appTagline}
      </p>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-white/5 rounded-lg p-0.5">
          {(['fr', 'en', 'ar'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => setLocale(lang)}
              className={`px-2 py-1 rounded-md text-xs font-semibold transition-all duration-200 ${
                locale === lang
                  ? 'bg-white dark:bg-white/10 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
              }`}
            >
              <span className="me-1">{localeLabels[lang].flag}</span>
              {localeLabels[lang].label}
            </button>
          ))}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200 dark:hover:bg-white/10 transition-all"
          title={theme === 'dark' ? t.lightMode : t.darkMode}
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
