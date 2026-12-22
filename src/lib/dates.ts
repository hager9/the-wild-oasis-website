import { ar, enUS } from "react-day-picker/locale";
import type { Locale } from "@/i18n/routing";

/** A calendar Date (local midnight) from yyyy-mm-dd, and back. */
export function fromIso(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toIso(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** react-day-picker settings for the page's language. */
export function calendarLocale(locale: Locale) {
  return locale === "ar"
    ? ({ locale: ar, numerals: "latn", dir: "rtl" } as const)
    : ({ locale: enUS, numerals: "latn", dir: "ltr" } as const);
}
