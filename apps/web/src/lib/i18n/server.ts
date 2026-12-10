import { cache } from 'react';

import { auth } from '@/auth';

import { DEFAULT_LOCALE, htmlLang as toHtmlLang, intlLocale as toIntlLocale, type Locale } from './config';
import { createTranslator, type TFunction } from './translate';

/**
 * Reads the signed-in account's language from the Auth.js session.
 *
 * Signed-out visitors (auth shell) fall back to English because the locale is
 * account-scoped. Wrapped in React `cache` so many server components in one
 * request hit the session once.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const session = await auth();
  return session?.user?.locale ?? DEFAULT_LOCALE;
});

export type ServerI18n = {
  locale: Locale;
  t: TFunction;
  intlLocale: string;
  htmlLang: string;
};

/** Server-component counterpart of `useI18n()`. */
export async function getI18n(): Promise<ServerI18n> {
  const locale = await getLocale();
  return {
    locale,
    t: createTranslator(locale),
    intlLocale: toIntlLocale(locale),
    htmlLang: toHtmlLang(locale),
  };
}
