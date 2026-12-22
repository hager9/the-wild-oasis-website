"use client";

import { CalendarDays, Minus, Plus, Search, Users } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "@/i18n/navigation";
import { calendarLocale, fromIso, toIso } from "@/lib/dates";
import { formatters, lodgeToday, nightsBetween } from "@/lib/format";
import { cn } from "@/lib/utils";

export type SearchValue = { checkIn?: string; checkOut?: string; adults: number; children: number };

/** Dates and party, then off to the stays page with them in the URL. */
export function SearchBar({
  initial,
  minNights,
  maxNights,
  variant = "glass",
  className,
}: {
  initial?: Partial<SearchValue>;
  minNights: number;
  maxNights: number;
  variant?: "glass" | "solid";
  className?: string;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const f = formatters(locale);
  const router = useRouter();
  const wide = useMediaQuery("(min-width: 768px)");
  const [range, setRange] = useState<DateRange | undefined>(
    initial?.checkIn ? { from: fromIso(initial.checkIn), to: initial.checkOut ? fromIso(initial.checkOut) : undefined } : undefined,
  );
  const [adults, setAdults] = useState(initial?.adults ?? 2);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const [datesOpen, setDatesOpen] = useState(false);

  const checkIn = range?.from ? toIso(range.from) : undefined;
  const checkOut = range?.to && range.from && range.to > range.from ? toIso(range.to) : undefined;
  const nights = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;

  const submit = () => {
    const q = new URLSearchParams();
    if (checkIn && checkOut) {
      q.set("check_in", checkIn);
      q.set("check_out", checkOut);
    }
    q.set("adults", String(adults));
    if (children) q.set("children", String(children));
    router.push(`/stays?${q.toString()}`);
  };

  const glass = variant === "glass";
  const field = cn(
    "flex min-w-0 flex-1 items-center gap-3 rounded-full px-5 py-3 text-start transition-colors",
    glass ? "hover:bg-white/10 focus-visible:bg-white/10" : "hover:bg-muted focus-visible:bg-muted",
    "focus-visible:outline-none",
  );
  const label = cn("text-[11px] font-semibold tracking-[0.14em] uppercase rtl:tracking-normal", glass ? "text-white/70" : "text-muted-foreground");

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-1 rounded-[1.75rem] p-1.5 sm:flex-row sm:items-center sm:rounded-full",
        glass
          ? "border border-white/25 bg-white/12 text-white shadow-2xl shadow-black/20 backdrop-blur-xl"
          : "border bg-card text-card-foreground shadow-lg shadow-black/5",
        className,
      )}
    >
      <Popover open={datesOpen} onOpenChange={setDatesOpen}>
        <PopoverTrigger asChild>
          <button type="button" className={field}>
            <CalendarDays className="size-5 shrink-0 opacity-70" />
            <span className="grid min-w-0">
              <span className={label}>{t("search.when")}</span>
              <span className="truncate text-sm font-medium">
                {checkIn && checkOut
                  ? `${f.dateRange(checkIn, checkOut)} · ${t("common.night", { count: nights })}`
                  : checkIn
                    ? `${f.date(checkIn, "short")} → …`
                    : t("search.whenPlaceholder")}
              </span>
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start" sideOffset={12}>
          <Calendar
            mode="range"
            numberOfMonths={wide ? 2 : 1}
            selected={range}
            onSelect={(r) => {
              setRange(r);
              if (r?.from && r.to && r.to > r.from) setDatesOpen(false);
            }}
            defaultMonth={range?.from}
            disabled={{ before: fromIso(lodgeToday()) }}
            startMonth={fromIso(lodgeToday())}
            min={minNights}
            max={maxNights}
            {...calendarLocale(locale)}
            className="p-4 [--cell-size:--spacing(10)]"
          />
          <div className="flex items-center justify-between gap-4 border-t px-4 py-3 text-xs text-muted-foreground">
            <span>
              {range?.from && !checkOut ? t("search.pickCheckOut") : t("search.minNights", { min: f.number(minNights), max: f.number(maxNights) })}
            </span>
            {range && (
              <Button variant="ghost" size="sm" onClick={() => setRange(undefined)}>
                {t("search.clear")}
              </Button>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <span className={cn("hidden h-8 w-px sm:block", glass ? "bg-white/20" : "bg-border")} aria-hidden />

      <Popover>
        <PopoverTrigger asChild>
          <button type="button" className={field}>
            <Users className="size-5 shrink-0 opacity-70" />
            <span className="grid min-w-0">
              <span className={label}>{t("search.who")}</span>
              <span className="truncate text-sm font-medium">
                {t("common.guests", { count: adults + children })}
                {children > 0 && ` · ${t("common.children", { count: children })}`}
              </span>
            </span>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-80 space-y-4 p-5" align="start" sideOffset={12}>
          <Stepper label={t("search.adults")} hint={t("search.adultsHint")} value={adults} min={1} max={12} onChange={setAdults} />
          <Stepper label={t("search.children")} hint={t("search.childrenHint")} value={children} min={0} max={8} onChange={setChildren} />
        </PopoverContent>
      </Popover>

      <Button
        size="lg"
        onClick={submit}
        className={cn("h-12 shrink-0 rounded-full px-6 text-base", glass && "bg-chart-3 text-black hover:bg-chart-3/90")}
      >
        <Search className="size-4" />
        <span className="sm:hidden lg:inline">{t("search.submit")}</span>
      </Button>
    </div>
  );
}

export function Stepper({
  label,
  hint,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
}) {
  const locale = useLocale();
  const f = formatters(locale);
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
      </div>
      <div className="flex items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8 rounded-full"
          disabled={value <= min}
          onClick={() => onChange(value - 1)}
          aria-label={`${label} −`}
        >
          <Minus className="size-3.5" />
        </Button>
        <span className="w-5 text-center font-medium tabular-nums" aria-live="polite">
          {f.number(value)}
        </span>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8 rounded-full"
          disabled={value >= max}
          onClick={() => onChange(value + 1)}
          aria-label={`${label} +`}
        >
          <Plus className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
