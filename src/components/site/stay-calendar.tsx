"use client";

import { useLocale } from "next-intl";
import { useMemo } from "react";
import type { DateRange } from "react-day-picker";
import { Calendar, CalendarDayButton } from "@/components/ui/calendar";
import { Skeleton } from "@/components/ui/skeleton";
import { firstTakenAfter, type Night } from "@/hooks/use-stay";
import { calendarLocale, fromIso, toIso } from "@/lib/dates";
import { addDays, formatters, lodgeToday } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The stay as yyyy-mm-dd strings; check-out only once it's after check-in. */
export function rangeDates(range: DateRange | undefined) {
  const checkIn = range?.from ? toIso(range.from) : undefined;
  const checkOut = range?.to && range.from && range.to > range.from ? toIso(range.to) : undefined;
  return { checkIn, checkOut };
}

/** Whether any night of the stay is already taken. */
export function includesTaken(nights: Map<string, Night> | null, checkIn?: string, checkOut?: string) {
  if (!nights || !checkIn || !checkOut) return false;
  for (let d = checkIn; d < checkOut; d = addDays(d, 1)) if (nights.get(d)?.booked) return true;
  return false;
}

/**
 * A range calendar for one home: each night's price under its date, taken
 * nights struck through, and check-out allowed on the morning a taken night begins.
 */
export function StayCalendar({
  nights,
  range,
  onChange,
  months = 1,
  className,
}: {
  nights: Map<string, Night> | null;
  range: DateRange | undefined;
  onChange: (range: DateRange | undefined) => void;
  months?: number;
  className?: string;
}) {
  const locale = useLocale();
  const f = formatters(locale);
  const today = lodgeToday();
  const { checkIn, checkOut } = rangeDates(range);
  const limit = useMemo(() => (checkIn && !checkOut ? firstTakenAfter(nights, checkIn) : null), [nights, checkIn, checkOut]);

  if (!nights) return <Skeleton className={cn("h-[21rem] w-full rounded-none", className)} />;

  const disabled = (date: Date) => {
    const iso = toIso(date);
    if (iso < today) return true;
    if (checkIn && !checkOut && iso > checkIn) return limit ? iso > limit : false;
    return nights.get(iso)?.booked ?? false;
  };

  return (
    <Calendar
      mode="range"
      numberOfMonths={months}
      selected={range}
      onSelect={(next, day) => {
        // A click after a full stay is chosen starts a new one.
        if (checkIn && checkOut) onChange({ from: day, to: undefined });
        else onChange(next);
      }}
      defaultMonth={range?.from ?? fromIso(today)}
      startMonth={fromIso(today)}
      endMonth={fromIso(addDays(today, 395))}
      disabled={disabled}
      excludeDisabled
      {...calendarLocale(locale)}
      className={cn("mx-auto w-full p-3 [--cell-size:--spacing(11)]", className)}
      classNames={{ root: "w-full", months: "relative flex w-full flex-col gap-6 md:flex-row", month: "w-full", month_grid: "w-full" }}
      components={{
        DayButton: ({ children, ...props }) => {
          const n = nights.get(toIso(props.day.date));
          return (
            <CalendarDayButton {...props}>
              {children}
              {n && !props.modifiers.disabled && !props.modifiers.outside && (
                <span className="text-[9px] tabular-nums">{f.number(Math.round(n.rate))}</span>
              )}
            </CalendarDayButton>
          );
        },
      }}
      modifiersClassNames={{ disabled: "[&_button]:line-through" }}
    />
  );
}
