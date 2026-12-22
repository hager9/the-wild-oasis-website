"use client";

import { Loader2, PencilLine, Star, X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { Stepper } from "@/components/site/search-bar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "@/i18n/navigation";
import { browserDb } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type Editable = { id: number; adults: number; children: number; requests: string; arrival: string; maxGuests: number };

/** Change the party, arrival time or requests; the price is worked out again. */
export function ChangeStay({ stay }: { stay: Editable }) {
  const t = useTranslations();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [adults, setAdults] = useState(stay.adults);
  const [children, setChildren] = useState(stay.children);
  const [requests, setRequests] = useState(stay.requests);
  const [arrival, setArrival] = useState(stay.arrival);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    const { error } = await browserDb().rpc("update_my_stay", {
      p_reservation_id: stay.id,
      p_adults: adults,
      p_children: children,
      // The database clears blank requests; a blank arrival time goes as null (the generated types don't say it may).
      p_special_requests: requests,
      p_arrival_time: (arrival || null) as string,
    });
    setBusy(false);
    if (error) return setError(error.hint === "capacity" ? "capacity" : error.hint === "locked" ? "locked" : "generic");
    toast.success(t("account.changed"));
    setOpen(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full">
          <PencilLine />
          {t("account.change")}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("account.changeTitle")}</DialogTitle>
          <DialogDescription>{t("account.changeBody")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-5">
          <div className="space-y-4 rounded-xl border p-4">
            <Stepper label={t("book.adults")} hint={t("search.adultsHint")} value={adults} min={1} max={stay.maxGuests - children} onChange={setAdults} />
            <Stepper label={t("book.children")} hint={t("search.childrenHint")} value={children} min={0} max={stay.maxGuests - adults} onChange={setChildren} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-arrival">{t("book.arrival")}</Label>
            <Input id="c-arrival" type="time" dir="ltr" value={arrival} onChange={(e) => setArrival(e.target.value)} className="h-11" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-requests">{t("book.requests")}</Label>
            <Textarea id="c-requests" rows={3} maxLength={1000} value={requests} onChange={(e) => setRequests(e.target.value)} />
          </div>
          {error && <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{t(`account.errors.${error as "generic"}`)}</p>}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={save} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />}
            {t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/** Cancel within the free window; the guest is asked first. */
export function CancelStay({ id, name, dates, freeUntil }: { id: number; name: string; dates: string; freeUntil: string | null }) {
  const t = useTranslations("account");
  const router = useRouter();
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const cancel = async (e: React.MouseEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(false);
    const { error } = await browserDb().rpc("cancel_my_stay", { p_reservation_id: id, p_reason: reason.trim() || undefined });
    setBusy(false);
    if (error) return setError(true);
    toast.success(t("cancelled_toast"));
    router.refresh();
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive">
          <X />
          {t("cancel")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("cancelTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("cancelBody", { name, dates })} {freeUntil && t("cancelFree", { date: freeUntil })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          <Label htmlFor="cancel-reason">{t("cancelReason")}</Label>
          <Textarea id="cancel-reason" rows={2} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        </div>
        {error && <p className="text-sm text-destructive">{t("errors.generic")}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancelKeep")}</AlertDialogCancel>
          <AlertDialogAction onClick={cancel} disabled={busy} className="bg-destructive text-white hover:bg-destructive/90">
            {busy && <Loader2 className="animate-spin" />}
            {t("cancelConfirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const SUBS = ["cleanliness", "comfort", "service", "location", "value"] as const;

function StarInput({ value, onChange, size = "lg", label }: { value: number; onChange: (v: number) => void; size?: "lg" | "sm"; label: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1" onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={String(n)}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
          className="transition-transform hover:scale-110"
        >
          <Star className={cn(size === "lg" ? "size-8" : "size-5", n <= shown ? "fill-chart-3 text-chart-3" : "text-muted-foreground/40")} />
        </button>
      ))}
    </div>
  );
}

/** A review of a finished stay; it waits for the lodge's team before it's shown. */
export function ReviewForm({ id }: { id: number }) {
  const t = useTranslations();
  const locale = useLocale();
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [subs, setSubs] = useState<Record<(typeof SUBS)[number], number>>({ cleanliness: 0, comfort: 0, service: 0, location: 0, value: 0 });
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rating) return setError(t("account.review.pickRating"));
    if (body.trim().length < 20) return setError(t("account.review.tooShort"));
    setBusy(true);
    setError(null);
    const { error } = await browserDb().rpc("submit_review", {
      p_reservation_id: id,
      p_rating: rating,
      p_title: title,
      p_body: body.trim(),
      p_language: locale,
      p_cleanliness: subs.cleanliness || undefined,
      p_comfort: subs.comfort || undefined,
      p_service: subs.service || undefined,
      p_location: subs.location || undefined,
      p_value: subs.value || undefined,
    });
    setBusy(false);
    if (error) return setError(t("account.errors.generic"));
    toast.success(t("account.review.sent"));
    router.refresh();
  };

  return (
    <form onSubmit={submit} className="space-y-6 rounded-[1.5rem] border bg-card p-6" noValidate>
      <div className="space-y-1">
        <h2 className="text-2xl">{t("account.review.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("account.review.body")}</p>
      </div>
      <div className="space-y-2">
        <Label>{t("account.review.rating")}</Label>
        <StarInput value={rating} onChange={setRating} label={t("account.review.rating")} />
      </div>
      <div className="space-y-3">
        <Label>{t("account.review.scores")}</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          {SUBS.map((s) => (
            <div key={s} className="flex items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-sm">
              {t(`scores.${s}`)}
              <StarInput size="sm" value={subs[s]} onChange={(v) => setSubs({ ...subs, [s]: v })} label={t(`scores.${s}`)} />
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-title">
          {t("account.review.titleLabel")} <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
        </Label>
        <Input id="r-title" maxLength={120} placeholder={t("account.review.titlePlaceholder")} value={title} onChange={(e) => setTitle(e.target.value)} className="h-11" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="r-body">{t("account.review.bodyLabel")}</Label>
        <Textarea id="r-body" rows={5} maxLength={2000} placeholder={t("account.review.bodyPlaceholder")} value={body} onChange={(e) => setBody(e.target.value)} />
        <p className="text-xs text-muted-foreground">{t("account.review.bodyHint")}</p>
      </div>
      {error && <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      <Button type="submit" size="lg" disabled={busy} className="rounded-full px-8">
        {busy && <Loader2 className="animate-spin" />}
        {t("account.review.submit")}
      </Button>
    </form>
  );
}
