import { ArrowLeft, CalendarDays, Clock, Mail, MessageSquareText, PartyPopper, Users } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { Reveal } from "@/components/motion";
import { Stars } from "@/components/stars";
import { Container } from "@/components/site/section";
import { CancelStay, ChangeStay, ReviewForm } from "@/components/site/stay-actions";
import { StayStatus } from "@/components/site/stay-status";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getLodge } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";
import { requireGuest } from "@/lib/guest";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/stays/[code]">): Promise<Metadata> {
  const { locale, code } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "account" });
  return { title: t("code", { code: code.toUpperCase() }) };
}

export default async function GuestStayPage({ params, searchParams }: PageProps<"/[locale]/account/stays/[code]">) {
  const { locale: raw, code } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const { stays } = await requireGuest(locale, `/account/stays/${code}`);
  const s = stays.find((x) => x.code.toLowerCase() === code.toLowerCase());
  if (!s) notFound();
  const isNew = (await searchParams).new === "1";

  const t = await getTranslations();
  const f = formatters(locale);
  const lodge = await getLodge();
  const name = pick(s.accommodation, "name", locale);
  const balance = Number(s.grand_total) - Number(s.amount_paid);
  const dates = f.dateRange(s.check_in, s.check_out);

  return (
    <Container className="max-w-5xl pt-28 pb-28 sm:pt-32">
      <Link href="/account" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4 rtl:-scale-x-100" />
        {t("account.title")}
      </Link>

      {isNew && s.status === "pending" && (
        <Reveal className="mb-8 flex items-start gap-4 rounded-[1.5rem] bg-primary p-6 text-primary-foreground">
          <PartyPopper className="mt-1 size-6 shrink-0" />
          <div className="space-y-1">
            <h2 className="font-sans text-xl font-semibold tracking-normal">{t("account.newTitle")}</h2>
            <p className="text-sm opacity-90">{t("account.newBody", { code: s.code })}</p>
          </div>
        </Reveal>
      )}

      <Reveal className="overflow-hidden rounded-[2rem] border bg-card">
        <div className="relative h-56 sm:h-72">
          {s.accommodation.cover_photo_url && (
            <Image src={s.accommodation.cover_photo_url} alt="" fill priority sizes="(min-width: 1024px) 64rem, 100vw" className="object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 space-y-2 p-6 text-white sm:p-8">
            <StayStatus status={s.status} className="bg-white/90" />
            <h1 className="text-3xl sm:text-5xl">{name}</h1>
            <p className="text-sm opacity-85">
              {t("account.code", { code: s.code })} · {t("account.booked", { date: f.date(s.created_at.slice(0, 10), "medium") })}
            </p>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <p className="text-muted-foreground">{t(`account.statusHint.${s.status}`)}</p>

          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Fact icon={CalendarDays} label={t("common.checkIn")} value={f.date(s.check_in, "full")} sub={t("room.rulesCheckIn", { time: f.time(lodge.check_in_time) })} />
            <Fact icon={CalendarDays} label={t("common.checkOut")} value={f.date(s.check_out, "full")} sub={t("common.night", { count: s.nights })} />
            <Fact icon={Users} label={t("account.party")} value={t("common.guests", { count: s.adults + s.children })} sub={`${t("common.adults", { count: s.adults })}${s.children ? ` · ${t("common.children", { count: s.children })}` : ""}`} />
            <Fact icon={Clock} label={t("account.arrival")} value={s.arrival_time ? f.time(s.arrival_time) : t("account.noArrival")} />
          </dl>

          <div className="grid gap-8 border-t pt-8 lg:grid-cols-2">
            <div className="space-y-6">
              <div className="space-y-2">
                <h2 className="flex items-center gap-2 font-sans text-sm font-semibold tracking-normal">
                  <MessageSquareText className="size-4" />
                  {t("account.requests")}
                </h2>
                <p className="text-sm whitespace-pre-line text-muted-foreground">{s.special_requests || t("account.noRequests")}</p>
              </div>
              <div className="space-y-3">
                <h2 className="font-sans text-sm font-semibold tracking-normal">{t("account.extras")}</h2>
                {s.extras.length ? (
                  <ul className="space-y-2 text-sm">
                    {s.extras.map((e) => (
                      <li key={e.id} className="flex items-center justify-between gap-3">
                        <span className="flex items-center gap-2">
                          <CatalogueIcon name={e.icon} className="size-4 text-accent-foreground" />
                          {pick(e, "name", locale)}
                        </span>
                        <span className="tabular-nums text-muted-foreground">{f.money(Number(e.total))}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted-foreground">{t("account.noExtras")}</p>
                )}
              </div>
            </div>

            <div className="space-y-2 rounded-2xl bg-secondary/50 p-5 text-sm">
              <h2 className="mb-3 font-sans text-sm font-semibold tracking-normal">{t("account.payment")}</h2>
              <Line label={t("room.quote.nights", { count: s.nights })} value={f.money(Number(s.accommodation_total))} />
              {Number(s.extras_total) > 0 && <Line label={t("account.extras")} value={f.money(Number(s.extras_total))} />}
              <Line label={t("book.tax", { rate: f.percent(Number(lodge.tax_rate)) })} value={f.money(Number(s.tax_total))} />
              <div className="flex justify-between border-t pt-2 text-base font-semibold">
                <span>{t("book.total")}</span>
                <span className="tabular-nums">{f.money(Number(s.grand_total))}</span>
              </div>
              {s.status !== "cancelled" && (
                <>
                  <Line label={t("account.paid")} value={f.money(Number(s.amount_paid))} />
                  <Line label={t("account.balance")} value={f.money(Math.max(0, balance))} strong />
                </>
              )}
            </div>
          </div>

          {(s.can_change || s.can_cancel || ["pending", "confirmed"].includes(s.status)) && (
            <div className="flex flex-wrap items-center gap-3 border-t pt-6">
              {s.can_change && (
                <ChangeStay
                  stay={{
                    id: s.id,
                    adults: s.adults,
                    children: s.children,
                    requests: s.special_requests ?? "",
                    arrival: s.arrival_time?.slice(0, 5) ?? "",
                    maxGuests: s.accommodation.max_guests,
                  }}
                />
              )}
              {s.can_cancel ? (
                <CancelStay id={s.id} name={name} dates={dates} freeUntil={s.free_cancel_until ? f.date(s.free_cancel_until, "long") : null} />
              ) : (
                ["pending", "confirmed"].includes(s.status) && <p className="text-sm text-muted-foreground">{t("account.tooLateCancel")}</p>
              )}
            </div>
          )}
        </div>
      </Reveal>

      <div className="mt-10 space-y-10">
        {s.can_review && <ReviewForm id={s.id} />}
        {s.review && (
          <div className="space-y-3 rounded-[1.5rem] border bg-card p-6">
            <h2 className="font-sans text-sm font-semibold tracking-normal">{t("account.review.yours")}</h2>
            <Stars value={s.review.rating} />
            {s.review.title && <p className="font-medium">{s.review.title}</p>}
            <p className="text-sm text-muted-foreground">{s.review.waiting ? t("account.review.waiting") : s.review.is_published ? t("account.review.published") : ""}</p>
            {s.review.reply && <p className="rounded-xl bg-secondary/60 p-4 text-sm">{s.review.reply}</p>}
          </div>
        )}
        <div className="flex items-start gap-3 rounded-[1.5rem] border border-dashed p-6 text-sm">
          <Mail className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">{t("account.contact")}</p>
            <p className="text-muted-foreground">{t("account.contactBody", { email: lodge.email ?? "", phone: lodge.phone ?? "", code: s.code })}</p>
          </div>
        </div>
      </div>
    </Container>
  );
}

function Fact({ icon: Icon, label, value, sub }: { icon: typeof Clock; label: string; value: string; sub?: string }) {
  return (
    <div className="space-y-1">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </dt>
      <dd className="font-medium">{value}</dd>
      {sub && <dd className="text-xs text-muted-foreground">{sub}</dd>}
    </div>
  );
}

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={strong ? "flex justify-between font-semibold" : "flex justify-between"}>
      <span className={strong ? "" : "text-muted-foreground"}>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
