import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ar"],
  defaultLocale: "en",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];

/** Arabic reads right to left; numbers and dates follow Egyptian conventions. */
export const localeInfo: Record<Locale, { dir: "ltr" | "rtl"; intl: string; label: string }> = {
  en: { dir: "ltr", intl: "en-US", label: "English" },
  ar: { dir: "rtl", intl: "ar-EG-u-nu-latn", label: "العربية" },
};
