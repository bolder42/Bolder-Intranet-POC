import { describe, expect, it } from "vitest";

import { DEFAULT_LOCALE, LOCALES, LocaleSchema, isLocale } from "./locale.js";

describe("locale", () => {
  it("defaults to English and exposes the supported languages", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(LOCALES).toEqual(["en", "pt"]);
  });

  it("accepts only supported languages", () => {
    expect(LocaleSchema.safeParse("en").success).toBe(true);
    expect(LocaleSchema.safeParse("pt").success).toBe(true);
    expect(LocaleSchema.safeParse("fr").success).toBe(false);
  });

  it("narrows unknown values with isLocale", () => {
    expect(isLocale("pt")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });
});
