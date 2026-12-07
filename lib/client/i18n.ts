'use client';
import { useCallback } from 'react';
import { useAppLang } from '@/components/LangDom';

/** t('English', 'हिंदी') in the current app language. */
export function useL() {
  const lang = useAppLang();
  return useCallback((en: string, hi: string) => (lang === 'hi' ? hi : en), [lang]);
}
