"use client";

import { ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { Stepper } from "@/components/site/search-bar";
import { Button } from "@/components/ui/button";
import { includesTaken, rangeDates, StayCalendar } from "@/components/site/stay-calendar";
import { useQuote, useStayCalendar } from "@/hooks/use-stay";
import { Link } from "@/i18n/navigation";
import { fromIso } from "@/lib/dates";
import { formatters, nightsBetween } from "@/lib/format";
import { cn } from "@/lib/utils";

export type PanelRules = { minNights: number; maxNights: number; taxRate: number; freeDays: number };

/**
 * Dates on a calendar that shows each night's price and the nights already
 * taken, the party, and the database's price for the stay; then on to booking.
 */
export function BookingPanel({
  stay,
  rules,
  initial,
}: {
  stay: { id: number; slug: string; maxGuests: number; fromPrice: number };
  rules: PanelRules;
  initial: { checkIn?: string; checkOut?: string; adults: number; children: number };
}) {
  const t = useTranslations();
  const locale = useLocale();
  const f = formatters(locale);
  const nights = useStayCalendar(stay.id);
  const [range, setRange] = useState<DateRange | undefined>(
    initial.checkIn && initial.checkOut ? { from: fromIso(initial.checkIn), to: fromIso(initial.checkOut) } : undefined,
  );
  const [adults, setAdults] = useState(Math.min(initial.adults, stay.maxGuests));
  const [children, setChildren] = useState(Math.min(initial.children, Math.max(0, stay.maxGuests - initial.adults)));

  const { checkIn, checkOut } = rangeDates(range);
  const count = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  const taken = useMemo(() => includesTaken(nights, checkIn, checkOut), [nights, checkIn, checkOut]);

  const problem =
    count && count < rules.minNights
      ? t("room.quote.tooShort", { count: rules.minNights })
      : count > rules.maxNights
        ? t("room.quote.tooLong", { count: rules.maxNights })
        : taken
          ? t("room.quote.taken")
          : null;

  const { quote, loading } = useQuote({
    accommodationId: stay.id,
    checkIn: problem ? undefined : checkIn,
    checkOut: problem ? undefined : checkOut,
    adults,
    children,
  });

  const query = new URLSearchParams({
    ...(checkIn && checkOut ? { check_in: checkIn, check_out: checkOut } : {}),
    adults: String(adults),
    ...(children ? { children: String(children) } : {}),
  }).toString();

  return (
    <div className="space-y-5 rounded-[1.75rem] border bg-card p-5 shadow-xl shadow-black/5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-1.5">
          {quote ? (
            <>
              <span className="text-2xl font-semibold tabular-nums">{f.money(quote.grand_total)}</span>
              <span className="text-sm text-muted-foreground">{t("room.quote.nights", { count: quote.nights })}</span>
            </>
          ) : (
            <>
              <span className="text-sm text-muted-foreground">{t("common.from")}</span>
              <span className="text-2xl font-semibold tabular-nums">{f.money(stay.fromPrice)}</span>
              <span className="text-sm text-muted-foreground">{t("common.perNight")}</span>
            </>
          )}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border">
        <StayCalendar nights={nights} range={range} onChange={setRange} />
        <p className="border-t bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          {checkIn && !checkOut ? t("search.pickCheckOut") : t("room.calendarHint")}
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border p-4">
        <Stepper
          label={t("search.adults")}
          hint={t("search.adultsHint")}
          value={adults}
          min={1}
          max={stay.maxGuests - children}
          onChange={setAdults}
        />
        <Stepper
          label={t("search.children")}
          hint={t("search.childrenHint")}
          value={children}
          min={0}
          max={stay.maxGuests - adults}
          onChange={setChildren}
        />
        <p className="text-xs text-muted-foreground">{t("common.upTo", { count: stay.maxGuests })}</p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={problem ?? (quote ? "quote" : loading ? "loading" : "empty")}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="text-sm"
        >
          {problem ? (
            <p className="rounded-xl bg-destructive/10 px-4 py-3 text-destructive">{problem}</p>
          ) : quote ? (
            <dl className="space-y-2">
              <Row
                label={`${t("room.quote.nights", { count: quote.nights })} · ${t("room.quote.average", { price: f.money(quote.accommodation_total / quote.nights) })}`}
                value={f.money(quote.accommodation_total)}
              />
              <Row label={t("room.quote.tax", { rate: f.percent(rules.taxRate) })} value={f.money(quote.tax_total)} />
              <Row label={t("room.quote.total")} value={f.money(quote.grand_total)} strong />
            </dl>
          ) : loading ? (
            <p className="text-muted-foreground">{t("room.quote.loading")}</p>
          ) : (
            <p className="text-muted-foreground">{t("room.quote.pickDates")}</p>
          )}
        </motion.div>
      </AnimatePresence>

      <Button
        asChild={!!quote && !problem}
        size="lg"
        disabled={!quote || !!problem}
        className={cn("h-12 w-full rounded-full text-base")}
      >
        {quote && !problem ? <Link href={`/book/${stay.slug}?${query}`}>{t("room.reserve")}</Link> : <span>{t("room.reserve")}</span>}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
        <ShieldCheck className="size-3.5" />
        {t("room.reserveHint")} · {t("common.payOnArrival")}
      </p>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4", strong && "border-t pt-2 text-base font-semibold")}>
      <dt className={cn(!strong && "text-muted-foreground")}>{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}
