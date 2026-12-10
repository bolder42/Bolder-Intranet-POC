'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';

import {
  DEFAULT_LOCALE,
  htmlLang as toHtmlLang,
  intlLocale as toIntlLocale,
  type Locale,
} from './config';
import { createTranslator, type TFunction } from './translate';

export type I18nContextValue = {
  locale: Locale;
  t: TFunction;
  /** BCP-47 locale for `Intl.DateTimeFormat`, `Intl.NumberFormat`, etc. */
  intlLocale: string;
  /** Value for the `<html lang>` attribute. */
  htmlLang: string;
};

const DEFAULT_CONTEXT: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  t: createTranslator(DEFAULT_LOCALE),
  intlLocale: toIntlLocale(DEFAULT_LOCALE),
  htmlLang: toHtmlLang(DEFAULT_LOCALE),
};

const I18nContext = createContext<I18nContextValue>(DEFAULT_CONTEXT);

export function I18nProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: createTranslator(locale),
      intlLocale: toIntlLocale(locale),
      htmlLang: toHtmlLang(locale),
    }),
    [locale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/**
 * Returns the translator for the current locale.
 *
 * When rendered without an `I18nProvider` (e.g. isolated component tests),
 * falls back to English so existing tests keep working unchanged.
 */
export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}
