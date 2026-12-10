import {
  DEFAULT_LOCALE,
  LOCALES,
  isLocale,
  type Locale,
} from '@bolder/shared';

export { DEFAULT_LOCALE, LOCALES, isLocale };
export type { Locale };

/** Human-readable names of the languages, always shown in their own language. */
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English',
  pt: 'Português',
};

/** BCP-47 locale used for dates, numbers and `Intl` formatting. */
export function intlLocale(locale: Locale): string {
  return locale === 'pt' ? 'pt-BR' : 'en-GB';
}

/** Value for the `<html lang>` attribute. */
export function htmlLang(locale: Locale): string {
  return locale === 'pt' ? 'pt-BR' : 'en';
}
