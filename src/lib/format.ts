import { localeInfo, type Locale } from "@/i18n/routing";

/** The lodge keeps its books in one currency (hotel_settings.currency). */
const CURRENCY = "USD";

/** Today's date in the lodge's own time zone (Siwa), as yyyy-mm-dd. */
export function lodgeToday(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo" }).format(new Date());
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  return Math.round((Date.parse(`${checkOut}T00:00:00Z`) - Date.parse(`${checkIn}T00:00:00Z`)) / 86_400_000);
}

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

/** Locale-aware formatters, usable on server and client. Arabic keeps Western digits, as ICU plurals in the messages do. */
export function formatters(locale: Locale) {
  const intl = localeInfo[locale]?.intl ?? "en-US";

  /** Whole amounts without ".00", cents whenever there are cents: a bill must add up. */
  const money = (value: number, opts: { compact?: boolean } = {}) => {
    const cents = !opts.compact && Math.round(value * 100) % 100 !== 0;
    // Arabic writes "US$" after the number, which right-to-left text flips to "$US": show "$615" kept left-to-right.
    const amount = new Intl.NumberFormat(locale === "ar" ? "en-US" : intl, {
      style: "currency",
      currency: CURRENCY,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: cents ? 2 : 0,
      maximumFractionDigits: cents ? 2 : opts.compact ? 1 : 0,
      notation: opts.compact ? "compact" : "standard",
    }).format(value);
    return locale === "ar" ? `\u2066${amount}\u2069` : amount;
  };

  const number = (value: number, digits = 0) =>
    new Intl.NumberFormat(intl, { maximumFractionDigits: digits, minimumFractionDigits: digits ? Math.min(digits, 1) : 0 }).format(value);

  const percent = (value: number, digits = 0) =>
    new Intl.NumberFormat(intl, { style: "percent", maximumFractionDigits: digits }).format(value);

  /** Dates from the database are plain yyyy-mm-dd; show them without shifting time zones. */
  const date = (iso: string, style: "short" | "medium" | "long" | "weekday" | "full" | "month" = "medium") =>
    new Intl.DateTimeFormat(intl, {
      timeZone: "UTC",
      ...(style === "short" && { day: "numeric", month: "short" }),
      ...(style === "medium" && { day: "numeric", month: "short", year: "numeric" }),
      ...(style === "long" && { day: "numeric", month: "long", year: "numeric" }),
      ...(style === "weekday" && { weekday: "short", day: "numeric", month: "short" }),
      ...(style === "full" && { weekday: "long", day: "numeric", month: "long", year: "numeric" }),
      ...(style === "month" && { month: "long", year: "numeric" }),
    }).format(new Date(`${iso.slice(0, 10)}T00:00:00Z`));

  /** "Mar 12 – Mar 15, 2027": built from plain dates, which read the same on server and browser. */
  const dateRange = (from: string, to: string) =>
    from.slice(0, 4) === to.slice(0, 4) ? `${date(from, "short")} – ${date(to, "medium")}` : `${date(from, "medium")} – ${date(to, "medium")}`;

  const time = (hhmm: string) => {
    const [h, m] = hhmm.split(":").map(Number);
    return new Intl.DateTimeFormat(intl, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).format(
      new Date(Date.UTC(2000, 0, 1, h, m)),
    );
  };

  return { intl, money, number, percent, date, dateRange, time };
}

/** Picks the field in the page's language: pick(room, "name", "ar") → room.name_ar. */
export function pick<T extends object, K extends string>(row: T, field: K, locale: Locale): string {
  const r = row as Record<string, unknown>;
  return String(r[`${field}_${locale}`] ?? r[`${field}_en`] ?? "");
}
