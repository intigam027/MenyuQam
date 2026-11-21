export const locales = ["az", "ru"] as const;
export const defaultLocale = "az" as const;
export const localePrefix = "always";

export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return locales.includes(value as Locale);
}
