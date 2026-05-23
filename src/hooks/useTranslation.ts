'use client';

import { useApp } from '@/context/AppContext';
import { translations } from '@/i18n/translations';

export function useT() {
  const { locale } = useApp();
  return translations[locale];
}
