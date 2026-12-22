"use client";
import { useEffect, useMemo, useState } from "react";
import { addDays, lodgeToday } from "@/lib/format";
import { browserDb } from "@/lib/supabase/browser";

export type Night = { rate: number; booked: boolean };

/** A year of nights for one home: each night's price and whether it's taken. */
export function useStayCalendar(accommodationId: number) {
  const [nights, setNights] = useState<Map<string, Night> | null>(null);
  useEffect(() => {
    let live = true;
    const from = lodgeToday();
    browserDb()
      .rpc("stay_calendar", { p_accommodation_id: accommodationId, p_from: from, p_to: addDays(from, 400) })
      .then(({ data }) => {
        if (!live) return;
        setNights(new Map((data ?? []).map((n) => [n.night, { rate: Number(n.rate), booked: n.booked }])));
      });
    return () => {
      live = false;
    };
  }, [accommodationId]);
  return nights;
}

/** The first taken night on or after `from`, if any: the latest possible check-out. */
export function firstTakenAfter(nights: Map<string, Night> | null, from: string) {
  if (!nights) return null;
  for (let d = from, i = 0; i < 400; d = addDays(d, 1), i++) {
    const n = nights.get(d);
    if (!n) return null;
    if (n.booked) return d;
  }
  return null;
}

export type Quote = {
  nights: number;
  accommodation_total: number;
  extras_total: number;
  tax_total: number;
  grand_total: number;
  nightly: { night: string; rate: number }[];
  extras: { id: number; slug: string; name_en: string; name_ar: string; price: number; pricing: string; total: number }[];
};

/** The database's price for a stay: the same numbers the lodge's staff see. */
export function useQuote(input: {
  accommodationId: number;
  checkIn?: string;
  checkOut?: string;
  adults: number;
  children: number;
  extras?: number[];
}) {
  const key = JSON.stringify(input);
  const [state, setState] = useState<{ key: string; quote: Quote | null } | null>(null);
  const extrasKey = (input.extras ?? []).join(",");

  useEffect(() => {
    if (!input.checkIn || !input.checkOut) return;
    let live = true;
    browserDb()
      .rpc("quote_stay", {
        p_accommodation_id: input.accommodationId,
        p_check_in: input.checkIn,
        p_check_out: input.checkOut,
        p_adults: input.adults,
        p_children: input.children,
        p_extras: extrasKey ? extrasKey.split(",").map(Number) : [],
      })
      .then(({ data }) => {
        if (!live) return;
        const row = data?.[0];
        setState({
          key,
          quote: row
            ? {
                nights: row.nights,
                accommodation_total: Number(row.accommodation_total),
                extras_total: Number(row.extras_total),
                tax_total: Number(row.tax_total),
                grand_total: Number(row.grand_total),
                nightly: ((row.nightly as Quote["nightly"]) ?? []).map((n) => ({ night: n.night, rate: Number(n.rate) })),
                extras: ((row.extras as Quote["extras"]) ?? []).map((e) => ({ ...e, price: Number(e.price), total: Number(e.total) })),
              }
            : null,
        });
      });
    return () => {
      live = false;
    };
  }, [key, input.accommodationId, input.checkIn, input.checkOut, input.adults, input.children, extrasKey]);

  return useMemo(
    () => ({
      quote: state?.key === key ? state.quote : null,
      loading: !!input.checkIn && !!input.checkOut && state?.key !== key,
    }),
    [state, key, input.checkIn, input.checkOut],
  );
}
