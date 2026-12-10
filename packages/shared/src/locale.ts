import { z } from "zod";

/**
 * Supported interface languages.
 *
 * `en` is the default for new accounts. The list is intentionally small for
 * the POC; adding a language means adding a dictionary and extending this
 * enum (plus the `users.locale` column enum in the database schema).
 */
export const LOCALES = ["en", "pt"] as const;

export const LocaleSchema = z.enum(LOCALES);

export type Locale = z.infer<typeof LocaleSchema>;

export const DEFAULT_LOCALE: Locale = "en";

export function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "pt";
}
