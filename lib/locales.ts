import type { Language } from "@/dictionaries/translations";

const localeLanguages = {
  tr: "TR",
  en: "EN",
  de: "DE",
  ru: "RU",
  ar: "AR",
} as const satisfies Record<Lowercase<Language>, Language>;

export type Locale = keyof typeof localeLanguages;
export const localeCodes = Object.keys(localeLanguages) as Locale[];

export function isLocale(value: string): value is Locale {
  return Object.hasOwn(localeLanguages, value);
}

export function localeToLanguage(locale: Locale): Language {
  return localeLanguages[locale];
}
