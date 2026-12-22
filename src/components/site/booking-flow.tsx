"use client";

import { Check, ChevronDown, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { CountryPicker } from "@/components/country-picker";
import { AuthForm } from "@/components/site/auth-form";
import { Stepper } from "@/components/site/search-bar";
import { includesTaken, rangeDates, StayCalendar } from "@/components/site/stay-calendar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSessionUser } from "@/hooks/use-session";
import { useQuote, useStayCalendar } from "@/hooks/use-stay";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useRouter } from "@/i18n/navigation";
import { fromIso } from "@/lib/dates";
import { addDays, formatters, nightsBetween, pick } from "@/lib/format";
import { browserDb } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type Extra = {
  id: number;
  slug: string;
  icon: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  price: number;
  pricing: "per_stay" | "per_night" | "per_guest" | "per_guest_per_night";
};

type Stay = {
  id: number;
  slug: string;
  name_en: string;
  name_ar: string;
  category_en: string;
  category_ar: string;
  photo: string | null;
  maxGuests: number;
};

type Rules = { minNights: number; maxNights: number; taxRate: number; freeDays: number; checkInTime: string };

const STEPS = ["stay", "extras", "details", "confirm"] as const;
type Step = (typeof STEPS)[number];

function extraTotal(e: Extra, nights: number, guests: number) {
  const n = { per_stay: 1, per_night: nights, per_guest: guests, per_guest_per_night: guests * nights }[e.pricing];
  return Number(e.price) * n;
}

const ERRORS = ["taken", "capacity", "length", "dates", "pending", "profile", "phone"] as const;

export function BookingFlow({
  stay,
  extras,
  rules,
  initial,
}: {
  stay: Stay;
  extras: Extra[];
  rules: Rules;
  initial: { checkIn?: string; checkOut?: string; adults: number; children: number };
}) {
  const t = useTranslations();
  const locale = useLocale();
  const f = formatters(locale);
  const router = useRouter();
  const user = useSessionUser();
  const wide = useMediaQuery("(min-width: 768px)");
  const nights = useStayCalendar(stay.id);

  const [step, setStep] = useState<Step>(initial.checkIn && initial.checkOut ? "extras" : "stay");
  const [range, setRange] = useState<DateRange | undefined>(
    initial.checkIn && initial.checkOut ? { from: fromIso(initial.checkIn), to: fromIso(initial.checkOut) } : undefined,
  );
  const [adults, setAdults] = useState(Math.min(Math.max(initial.adults, 1), stay.maxGuests));
  const [children, setChildren] = useState(Math.min(initial.children, Math.max(0, stay.maxGuests - initial.adults)));
  const [chosen, setChosen] = useState<number[]>([]);
  const [profile, setProfile] = useState({ name: "", phone: "", country: "", marketing: false });
  const [arrival, setArrival] = useState("");
  const [requests, setRequests] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { checkIn, checkOut } = rangeDates(range);
  const count = checkIn && checkOut ? nightsBetween(checkIn, checkOut) : 0;
  const guests = adults + children;
  const taken = includesTaken(nights, checkIn, checkOut);
  const lengthOk = count >= rules.minNights && count <= rules.maxNights;
  const datesOk = !!checkIn && !!checkOut && lengthOk && !taken;

  const { quote, loading } = useQuote({
    accommodationId: stay.id,
    checkIn: datesOk ? checkIn : undefined,
    checkOut: datesOk ? checkOut : undefined,
    adults,
    children,
    extras: chosen,
  });

  // Fill the form from the guest's saved details once they're signed in.
  useEffect(() => {
    if (!user) return;
    let live = true;
    browserDb()
      .rpc("my_profile")
      .then(({ data }) => {
        if (!live) return;
        const p = data?.[0];
        setProfile((cur) => ({
          name: cur.name || p?.full_name || (user.user_metadata?.full_name as string | undefined) || "",
          phone: cur.phone || p?.phone || "",
          country: cur.country || p?.country_code || "",
          marketing: cur.marketing || !!p?.marketing_opt_in,
        }));
      });
    return () => {
      live = false;
    };
  }, [user]);

  const go = (next: Step) => {
    setError(null);
    setStep(next);
    requestAnimationFrame(() => document.getElementById(`step-${next}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const saveDetails = async () => {
    setError(null);
    if (profile.name.trim().length < 2) return setError("profile");
    setBusy(true);
    const { error } = await browserDb().rpc("save_my_profile", {
      p_full_name: profile.name.trim(),
      p_phone: profile.phone.trim() || undefined,
      p_country_code: profile.country || undefined,
      p_marketing_opt_in: profile.marketing,
    });
    setBusy(false);
    if (error) return setError(error.hint === "phone" ? "phone" : error.hint === "name" ? "profile" : "generic");
    go("confirm");
  };

  const submit = async () => {
    setError(null);
    if (!agreed) return setError("terms");
    if (!checkIn || !checkOut) return go("stay");
    setBusy(true);
    const { data, error } = await browserDb().rpc("book_stay", {
      p_accommodation_id: stay.id,
      p_check_in: checkIn,
      p_check_out: checkOut,
      p_adults: adults,
      p_children: children,
      p_extras: chosen,
      p_special_requests: requests.trim() || undefined,
      p_arrival_time: arrival || undefined,
    });
    if (error || !data?.[0]) {
      setBusy(false);
      const hint = error?.hint as (typeof ERRORS)[number] | undefined;
      return setError(hint && (ERRORS as readonly string[]).includes(hint) ? hint : "generic");
    }
    router.push(`/account/stays/${data[0].code}?new=1`);
    router.refresh();
  };

  const done = (s: Step) => STEPS.indexOf(s) < STEPS.indexOf(step);
  const freeUntil = checkIn ? addDays(checkIn, -rules.freeDays) : null;

  const errorText = (key: string) =>
    key === "terms"
      ? t("book.errors.terms")
      : key === "length"
        ? t("book.errors.length", { min: f.number(rules.minNights), max: f.number(rules.maxNights) })
        : t(`book.errors.${key as "generic"}`);

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:gap-14">
      <ol className="min-w-0 space-y-4">
        {/* 1 · Dates and party */}
        <StepCard id="stay" n={1} title={t("book.steps.stay")} active={step === "stay"} done={done("stay")} onEdit={() => go("stay")}
          summary={checkIn && checkOut ? `${f.dateRange(checkIn, checkOut)} · ${t("common.night", { count })} · ${t("common.guests", { count: guests })}` : undefined}>
          <p className="text-sm text-muted-foreground">{t("book.stayBody")}</p>
          <div className="overflow-hidden rounded-2xl border">
            <StayCalendar nights={nights} range={range} onChange={setRange} months={wide ? 2 : 1} />
          </div>
          <div className="grid gap-4 rounded-2xl border p-4 sm:grid-cols-2 sm:gap-8">
            <Stepper label={t("book.adults")} hint={t("search.adultsHint")} value={adults} min={1} max={stay.maxGuests - children} onChange={setAdults} />
            <Stepper label={t("book.children")} hint={t("search.childrenHint")} value={children} min={0} max={stay.maxGuests - adults} onChange={setChildren} />
          </div>
          {taken && <ErrorNote>{t("book.unavailable")}</ErrorNote>}
          {checkIn && checkOut && !lengthOk && <ErrorNote>{errorText("length")}</ErrorNote>}
          <Button size="lg" className="rounded-full px-8" disabled={!datesOk} onClick={() => go("extras")}>
            {t("common.continue")}
          </Button>
        </StepCard>

        {/* 2 · Extras */}
        <StepCard id="extras" n={2} title={t("book.steps.extras")} active={step === "extras"} done={done("extras")} onEdit={() => go("extras")}
          summary={chosen.length ? extras.filter((e) => chosen.includes(e.id)).map((e) => pick(e, "name", locale)).join(", ") : t("account.noExtras")}>
          <div className="space-y-1">
            <h3 className="font-sans text-lg font-semibold tracking-normal">{t("book.extrasTitle")}</h3>
            <p className="text-sm text-muted-foreground">{t("book.extrasBody")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {extras.map((e) => {
              const on = chosen.includes(e.id);
              return (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setChosen(on ? chosen.filter((x) => x !== e.id) : [...chosen, e.id])}
                  className={cn(
                    "group flex flex-col gap-3 rounded-2xl border p-4 text-start transition-all",
                    on ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:border-foreground/30",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={cn("flex size-10 items-center justify-center rounded-full", on ? "bg-primary text-primary-foreground" : "bg-secondary")}>
                      <CatalogueIcon name={e.icon} className="size-5" />
                    </span>
                    <span
                      className={cn(
                        "flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
                        on ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {on && <Check className="size-3" />}
                      {on ? t("book.extraAdded") : t("book.extraAdd")}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="font-medium">{pick(e, "name", locale)}</div>
                    <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">{pick(e, "description", locale)}</p>
                  </div>
                  <div className="mt-auto text-sm">
                    <span className="font-medium">{f.money(Number(e.price))}</span>{" "}
                    <span className="text-muted-foreground">{t(`common.pricing.${e.pricing}`)}</span>
                    {count > 0 && e.pricing !== "per_stay" && (
                      <span className="block text-xs text-muted-foreground">
                        {t("book.extraTotal", { price: f.money(extraTotal(e, count, guests)) })}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <Button size="lg" className="rounded-full px-8" onClick={() => go("details")}>
            {t("common.continue")}
          </Button>
        </StepCard>

        {/* 3 · Details */}
        <StepCard id="details" n={3} title={t("book.steps.details")} active={step === "details"} done={done("details")} onEdit={() => go("details")}
          summary={profile.name ? [profile.name, user?.email].filter(Boolean).join(" · ") : undefined}>
          {user === undefined ? (
            <Loader2 className="animate-spin text-muted-foreground" />
          ) : !user ? (
            <div className="space-y-5">
              <p className="text-sm text-muted-foreground">{t("book.signInFirst")}</p>
              <div className="max-w-md">
                <AuthForm initialMode="sign-up" compact next={`/book/${stay.slug}`} onDone={() => router.refresh()} />
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-secondary/60 px-4 py-3 text-sm">
                <span>{t("book.signedInAs", { email: user.email ?? "" })}</span>
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                  onClick={async () => {
                    await browserDb().auth.signOut();
                    setProfile({ name: "", phone: "", country: "", marketing: false });
                  }}
                >
                  <LogOut className="size-3.5 rtl:-scale-x-100" />
                  {t("book.notYou")}
                </button>
              </div>
              <p className="text-sm text-muted-foreground">{t("book.detailsBody")}</p>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t("book.fullName")} id="b-name" className="sm:col-span-2">
                  <Input id="b-name" autoComplete="name" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} className="h-11" />
                </Field>
                <Field label={t("book.phone")} id="b-phone" hint={t("book.phoneHint")} optional={t("common.optional")}>
                  <Input id="b-phone" type="tel" dir="ltr" autoComplete="tel" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} className="h-11" />
                </Field>
                <Field label={t("book.country")} id="b-country" optional={t("common.optional")}>
                  <CountryPicker id="b-country" value={profile.country} onChange={(c) => setProfile({ ...profile, country: c })} />
                </Field>
                <Field label={t("book.arrival")} id="b-arrival" hint={t("book.arrivalHint", { time: f.time(rules.checkInTime) })} optional={t("common.optional")}>
                  <Input id="b-arrival" type="time" dir="ltr" value={arrival} onChange={(e) => setArrival(e.target.value)} className="h-11" />
                </Field>
                <Field label={t("book.requests")} id="b-requests" hint={t("book.requestsHint")} optional={t("common.optional")} className="sm:col-span-2">
                  <Textarea id="b-requests" rows={3} maxLength={1000} value={requests} onChange={(e) => setRequests(e.target.value)} />
                </Field>
              </div>
              <label className="flex items-center gap-3 text-sm">
                <Checkbox checked={profile.marketing} onCheckedChange={(v) => setProfile({ ...profile, marketing: v === true })} />
                {t("book.marketing")}
              </label>
              {error && step === "details" && <ErrorNote>{errorText(error)}</ErrorNote>}
              <Button size="lg" className="rounded-full px-8" disabled={busy} onClick={saveDetails}>
                {busy && <Loader2 className="animate-spin" />}
                {t("common.continue")}
              </Button>
            </div>
          )}
        </StepCard>

        {/* 4 · Confirm */}
        <StepCard id="confirm" n={4} title={t("book.steps.confirm")} active={step === "confirm"} done={false} onEdit={() => go("confirm")}>
          <div className="space-y-1">
            <h3 className="font-sans text-lg font-semibold tracking-normal">{t("book.confirmTitle")}</h3>
            <p className="text-sm text-muted-foreground">{t("book.confirmBody")}</p>
          </div>
          {freeUntil && (
            <div className="flex items-start gap-3 rounded-xl border p-4 text-sm">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" />
              <div>
                <div className="font-medium">{t("book.policyTitle")}</div>
                <p className="text-muted-foreground">{t("book.policyBody", { date: f.date(freeUntil, "long") })}</p>
              </div>
            </div>
          )}
          <label className="flex items-start gap-3 text-sm">
            <Checkbox checked={agreed} onCheckedChange={(v) => setAgreed(v === true)} className="mt-0.5" />
            {t("book.terms")}
          </label>
          {error && step === "confirm" && <ErrorNote>{errorText(error)}</ErrorNote>}
          <Button size="lg" className="h-12 w-full rounded-full text-base sm:w-auto sm:px-10" disabled={busy || !quote} onClick={submit}>
            {busy && <Loader2 className="animate-spin" />}
            {busy ? t("book.submitting") : t("book.submit")}
          </Button>
        </StepCard>
      </ol>

      <aside>
        <Summary stay={stay} quote={quote} loading={loading} checkIn={checkIn} checkOut={checkOut} count={count} guests={guests} taxRate={rules.taxRate} />
      </aside>
    </div>
  );
}

function StepCard({
  id,
  n,
  title,
  active,
  done,
  summary,
  onEdit,
  children,
}: {
  id: Step;
  n: number;
  title: string;
  active: boolean;
  done: boolean;
  summary?: string;
  onEdit: () => void;
  children: React.ReactNode;
}) {
  const t = useTranslations("common");
  return (
    <li id={`step-${id}`} className={cn("scroll-mt-24 rounded-[1.5rem] border bg-card transition-shadow", active && "shadow-xl shadow-black/5")}>
      <button
        type="button"
        onClick={onEdit}
        disabled={!done || active}
        className="flex w-full items-center gap-4 p-5 text-start sm:p-6"
        aria-expanded={active}
      >
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors",
            done ? "bg-success text-white" : active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
          )}
        >
          {done ? <Check className="size-4" /> : n}
        </span>
        <span className="min-w-0 flex-1">
          <span className={cn("block font-heading text-xl rtl:font-sans", !active && !done && "text-muted-foreground")}>{title}</span>
          {done && summary && <span className="block truncate text-sm text-muted-foreground">{summary}</span>}
        </span>
        {done && (
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            {t("edit")}
            <ChevronDown className="size-4" />
          </span>
        )}
      </button>
      <AnimatePresence initial={false}>
        {active && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="space-y-6 px-5 pb-6 sm:px-6">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function Field({
  label,
  id,
  hint,
  optional,
  className,
  children,
}: {
  label: string;
  id: string;
  hint?: string;
  optional?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">({optional})</span>}
      </Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
      {children}
    </p>
  );
}

function Summary({
  stay,
  quote,
  loading,
  checkIn,
  checkOut,
  count,
  guests,
  taxRate,
}: {
  stay: Stay;
  quote: ReturnType<typeof useQuote>["quote"];
  loading: boolean;
  checkIn?: string;
  checkOut?: string;
  count: number;
  guests: number;
  taxRate: number;
}) {
  const t = useTranslations();
  const locale = useLocale();
  const f = formatters(locale);
  const [showNights, setShowNights] = useState(false);
  const extraLines = useMemo(() => quote?.extras ?? [], [quote]);

  return (
    <div className="space-y-5 rounded-[1.5rem] border bg-card p-5 lg:sticky lg:top-24">
      <div className="flex gap-4">
        {stay.photo && (
          <div className="relative size-24 shrink-0 overflow-hidden rounded-xl">
            <Image src={stay.photo} alt="" fill sizes="96px" className="object-cover" />
          </div>
        )}
        <div className="min-w-0 space-y-1">
          <p className="text-xs text-muted-foreground">{pick({ name_en: stay.category_en, name_ar: stay.category_ar }, "name", locale)}</p>
          <h2 className="text-xl leading-tight">{pick(stay, "name", locale)}</h2>
        </div>
      </div>
      <dl className="grid grid-cols-2 gap-3 border-y py-4 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{t("common.checkIn")}</dt>
          <dd className="font-medium">{checkIn ? f.date(checkIn, "weekday") : "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("common.checkOut")}</dt>
          <dd className="font-medium">{checkOut ? f.date(checkOut, "weekday") : "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("common.nights")}</dt>
          <dd className="font-medium">{count ? f.number(count) : "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">{t("common.guestsLabel")}</dt>
          <dd className="font-medium">{f.number(guests)}</dd>
        </div>
      </dl>
      {quote ? (
        <div className="space-y-2 text-sm">
          <h3 className="font-sans text-sm font-semibold tracking-normal">{t("book.priceTitle")}</h3>
          <button type="button" className="flex w-full justify-between gap-4 text-start" onClick={() => setShowNights(!showNights)} aria-expanded={showNights}>
            <span className="flex items-center gap-1 text-muted-foreground">
              {t("room.quote.nights", { count: quote.nights })}
              <ChevronDown className={cn("size-3.5 transition-transform", showNights && "rotate-180")} />
            </span>
            <span className="tabular-nums">{f.money(quote.accommodation_total)}</span>
          </button>
          <AnimatePresence initial={false}>
            {showNights && (
              <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="space-y-1 overflow-hidden ps-3 text-xs text-muted-foreground">
                {quote.nightly.map((n) => (
                  <li key={n.night} className="flex justify-between">
                    <span>{f.date(n.night, "weekday")}</span>
                    <span className="tabular-nums">{f.money(n.rate)}</span>
                  </li>
                ))}
              </motion.ul>
            )}
          </AnimatePresence>
          {extraLines.map((e) => (
            <div key={e.id} className="flex justify-between gap-4">
              <span className="text-muted-foreground">{pick(e, "name", locale)}</span>
              <span className="tabular-nums">{f.money(e.total)}</span>
            </div>
          ))}
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">{t("book.tax", { rate: f.percent(taxRate) })}</span>
            <span className="tabular-nums">{f.money(quote.tax_total)}</span>
          </div>
          <div className="flex justify-between gap-4 border-t pt-3 text-base font-semibold">
            <span>{t("book.total")}</span>
            <motion.span key={quote.grand_total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="tabular-nums">
              {f.money(quote.grand_total)}
            </motion.span>
          </div>
          <div className="space-y-1 rounded-xl bg-secondary/60 p-3 text-xs">
            <div className="flex justify-between">
              <span>{t("book.dueNow")}</span>
              <span className="tabular-nums">{f.money(0)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>{t("book.dueOnArrival")}</span>
              <span className="tabular-nums">{f.money(quote.grand_total)}</span>
            </div>
          </div>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{loading ? t("room.quote.loading") : t("room.quote.pickDates")}</p>
      )}
    </div>
  );
}
