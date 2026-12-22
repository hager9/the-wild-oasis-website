import { isIsoDate, lodgeToday, nightsBetween } from "@/lib/format";

export type StaySearch = {
  checkIn?: string;
  checkOut?: string;
  adults: number;
  children: number;
  collection?: string;
  sort: "recommended" | "price_asc" | "price_desc" | "rating" | "size";
};

const SORTS = ["recommended", "price_asc", "price_desc", "rating", "size"] as const;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const count = (v: string | undefined, fallback: number, min: number, max: number) => {
  const n = Number(v);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
};

/** Reads the stays search from the URL, dropping anything that doesn't make sense. */
export function parseSearch(params: Record<string, string | string[] | undefined>): StaySearch {
  let checkIn = one(params.check_in);
  let checkOut = one(params.check_out);
  if (!isIsoDate(checkIn) || !isIsoDate(checkOut) || checkIn < lodgeToday() || nightsBetween(checkIn, checkOut) < 1 || nightsBetween(checkIn, checkOut) > 60) {
    checkIn = undefined;
    checkOut = undefined;
  }
  const sort = one(params.sort);
  return {
    checkIn,
    checkOut,
    adults: count(one(params.adults), 2, 1, 12),
    children: count(one(params.children), 0, 0, 8),
    collection: one(params.collection) || undefined,
    sort: (SORTS as readonly string[]).includes(sort ?? "") ? (sort as StaySearch["sort"]) : "recommended",
  };
}

/** The search as a query string, for links that carry it along. */
export function searchQuery(s: Partial<StaySearch>, extra: Record<string, string | undefined> = {}) {
  const q = new URLSearchParams();
  if (s.checkIn && s.checkOut) {
    q.set("check_in", s.checkIn);
    q.set("check_out", s.checkOut);
  }
  if (s.adults) q.set("adults", String(s.adults));
  if (s.children) q.set("children", String(s.children));
  for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
  return q.toString();
}
