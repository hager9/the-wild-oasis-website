import { CalendarDays, ChevronRight, Luggage } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RevealGroup, RevealItem } from "@/components/motion";
import { Container, PageIntro } from "@/components/site/section";
import { StayStatus } from "@/components/site/stay-status";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { formatters, lodgeToday, nightsBetween, pick } from "@/lib/format";
import { requireGuest, type GuestStay } from "@/lib/guest";

export async function generateMetadata({ params }: PageProps<"/[locale]/account">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return { title: t("account") };
}

export default async function AccountPage({ params }: PageProps<"/[locale]/account">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("account");
  const { profile, stays, user } = await requireGuest(locale, "/account");
  const today = lodgeToday();

  const upcoming = stays.filter((s) => ["pending", "confirmed", "checked_in"].includes(s.status) && s.check_out >= today).reverse();
  const past = stays.filter((s) => s.status === "checked_out" || (s.status !== "cancelled" && s.check_out < today && !upcoming.includes(s)));
  const cancelled = stays.filter((s) => s.status === "cancelled");
  const name = (profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? "").split(" ")[0];

  return (
    <>
      <PageIntro eyebrow={t("title")} title={name ? t("hello", { name }) : t("title")} body={t("body")} />
      <Container className="space-y-16 pb-28">
        {stays.length === 0 ? (
          <div className="flex flex-col items-center gap-4 rounded-[2rem] border border-dashed p-14 text-center">
            <Luggage className="size-9 text-muted-foreground" />
            <h2 className="text-3xl">{t("none")}</h2>
            <p className="text-muted-foreground">{t("noneBody")}</p>
            <Button asChild size="lg" className="rounded-full">
              <Link href="/stays">{t("findStay")}</Link>
            </Button>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && <Group title={t("upcoming")} stays={upcoming} locale={locale} big />}
            {past.length > 0 && <Group title={t("past")} stays={past} locale={locale} />}
            {cancelled.length > 0 && <Group title={t("cancelled")} stays={cancelled} locale={locale} />}
          </>
        )}
      </Container>
    </>
  );
}

async function Group({ title, stays, locale, big }: { title: string; stays: GuestStay[]; locale: Locale; big?: boolean }) {
  const t = await getTranslations();
  const f = formatters(locale);
  const today = lodgeToday();
  return (
    <section className="space-y-6">
      <h2 className="text-3xl">{title}</h2>
      <RevealGroup className={big ? "grid gap-5 lg:grid-cols-2" : "grid gap-4 md:grid-cols-2 xl:grid-cols-3"}>
        {stays.map((s) => {
          const days = nightsBetween(today, s.check_in);
          return (
            <RevealItem key={s.id}>
              <Link href={`/account/stays/${s.code}`} className="group flex h-full gap-4 overflow-hidden rounded-[1.5rem] border bg-card p-3 transition-shadow hover:shadow-lg">
                <div className={big ? "relative aspect-square w-36 shrink-0 overflow-hidden rounded-2xl sm:w-44" : "relative aspect-square w-24 shrink-0 overflow-hidden rounded-xl"}>
                  {s.accommodation.cover_photo_url && (
                    <Image src={s.accommodation.cover_photo_url} alt="" fill sizes="176px" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2 py-1 pe-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StayStatus status={s.status} />
                    {big && days >= 0 && s.status !== "checked_in" && <span className="text-xs text-muted-foreground">{t("account.inDays", { count: days })}</span>}
                  </div>
                  <h3 className={big ? "text-2xl leading-tight" : "text-lg leading-tight"}>{pick(s.accommodation, "name", locale)}</h3>
                  <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    {f.dateRange(s.check_in, s.check_out)} · {t("common.night", { count: s.nights })}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium tabular-nums">{f.money(Number(s.grand_total))}</span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      {s.code}
                      <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </div>
              </Link>
            </RevealItem>
          );
        })}
      </RevealGroup>
    </section>
  );
}
