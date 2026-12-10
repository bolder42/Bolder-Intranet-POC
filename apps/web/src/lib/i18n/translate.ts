import { DEFAULT_LOCALE, type Locale } from './config';
import { en, type MessageKey } from './dictionaries/en';
import { pt } from './dictionaries/pt';

export type TranslationKey = MessageKey;
export type TranslationValues = Record<string, string | number>;
export type TFunction = (key: TranslationKey, values?: TranslationValues) => string;

const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = { en, pt };

/**
 * Resolves a key in the given locale, falling back to English and finally to
 * the key itself (useful while a translation is being added). `{name}`
 * placeholders are replaced from `values`.
 */
export function translate(
  locale: Locale,
  key: TranslationKey,
  values?: TranslationValues,
): string {
  const template = DICTIONARIES[locale]?.[key] ?? en[key] ?? key;
  if (!values) return template;
  return template.replace(/\{(\w+)\}/g, (_match, name: string) =>
    values[name] === undefined ? `{${name}}` : String(values[name]),
  );
}

/** Creates a translator bound to one locale (used by client and server). */
export function createTranslator(locale: Locale = DEFAULT_LOCALE): TFunction {
  return (key, values) => translate(locale, key, values);
}
