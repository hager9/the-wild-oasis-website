import { BedDouble, Bath, CalendarRange, Clock, Eye, Maximize2, Moon, ShieldCheck, Star, Users, VolumeX, Wallet } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { BookingPanel } from "@/components/site/booking-panel";
import { Gallery } from "@/components/site/gallery";
import { ReviewCard } from "@/components/site/review-card";
import { ScoreSummary } from "@/components/site/score-summary";
import { Container, Eyebrow } from "@/components/site/section";
import { StayCard } from "@/components/site/stay-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { basePrice, getAccommodation, getCatalogue, getLodge, getReviews, lodgeScore } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";
import { parseSearch } from "@/lib/search";

export const revalidate = 300;

export async function generateStaticParams() {
  const { accommodations } = await getCatalogue();
  return routing.locales.flatMap((locale) => accommodations.map((a) => ({ locale, slug: a.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/stays/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const stay = await getAccommodation(slug);
  if (!stay) return {};
  return {
    title: pick(stay, "name", locale as Locale),
    description: pick(stay, "summary", locale as Locale),
    openGraph: { images: stay.cover_photo_url ? [{ url: stay.cover_photo_url }] : [] },
  };
}

export default async function StayPage({ params, searchParams }: PageProps<"/[locale]/stays/[slug]">) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const stay = await getAccommodation(slug);
  if (!stay) notFound();

  const t = await getTranslations();
  const f = formatters(locale);
  const [lodge, { accommodations }, reviews] = await Promise.all([getLodge(), getCatalogue(), getReviews(stay.id, 6)]);
  const search = parseSearch(await searchParams);
  const score = lodgeScore([stay]);
  const name = pick(stay, "name", locale);

  const photos = [
    ...(stay.cover_photo_url ? [{ url: stay.cover_photo_url, alt: name }] : []),
    ...stay.photos.map((p) => ({ url: p.url, alt: pick(p, "alt", locale) || name })),
  ].filter((p, i, all) => all.findIndex((x) => x.url === p.url) === i);

  const similar = accommodations
    .filter((a) => a.id !== stay.id)
    .sort((a, b) => Number(b.category_id === stay.category_id) - Number(a.category_id === stay.category_id) || Math.abs(basePrice(a) - basePrice(stay)) - Math.abs(basePrice(b) - basePrice(stay)))
    .slice(0, 3);

  const facts = [
    { icon: Users, text: t("common.upTo", { count: stay.max_guests }) },
    { icon: BedDouble, text: `${t("common.bedrooms", { count: stay.bedrooms })} · ${t("common.beds", { count: stay.beds })}` },
    { icon: Bath, text: t("common.baths", { count: stay.bathrooms }) },
    ...(stay.size_sqm ? [{ icon: Maximize2, text: t("common.sqm", { size: f.number(stay.size_sqm) }) }] : []),
    ...(pick(stay, "view", locale) ? [{ icon: Eye, text: pick(stay, "view", locale) }] : []),
  ];

  const rules = [
    { icon: Clock, text: t("room.rulesCheckIn", { time: f.time(lodge.check_in_time) }) },
    { icon: Moon, text: t("room.rulesCheckOut", { time: f.time(lodge.check_out_time) }) },
    { icon: CalendarRange, text: t("room.rulesNights", { min: f.number(lodge.min_nights), max: f.number(lodge.max_nights) }) },
    { icon: ShieldCheck, text: t("room.rulesCancel", { days: lodge.cancellation_free_days }) },
    { icon: Wallet, text: t("room.rulesPay") },
    { icon: VolumeX, text: t("room.rulesQuiet") },
  ];

  return (
    <>
      <Container className="pt-28 sm:pt-32">
        <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-3">
            <Link href={`/stays?collection=${stay.category.slug}`}>
              <Eyebrow>{pick(stay.category, "name", locale)}</Eyebrow>
            </Link>
            <h1 className="text-4xl leading-tight sm:text-6xl">{name}</h1>
          </div>
          {score.reviews > 0 && (
            <a href="#reviews" className="flex items-center gap-1.5 text-sm">
              <Star className="size-4 fill-chart-3 text-chart-3" />
              <span className="font-semibold tabular-nums">{f.number(score.rating ?? 0, 1)}</span>
              <span className="text-muted-foreground underline-offset-4 hover:underline">{t("common.reviewsCount", { count: score.reviews })}</span>
            </a>
          )}
        </Reveal>
        <Reveal delay={0.05}>
          <Gallery photos={photos} title={name} />
        </Reveal>
      </Container>

      <Container className="grid gap-14 py-14 lg:grid-cols-[1fr_26rem] lg:gap-16">
        <div className="min-w-0 space-y-14">
          <Reveal className="space-y-6">
            <ul className="flex flex-wrap gap-x-6 gap-y-3 border-b pb-6 text-sm">
              {facts.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-2">
                  <Icon className="size-4 text-accent-foreground" />
                  {text}
                </li>
              ))}
            </ul>
            <p className="font-heading text-2xl leading-snug text-balance rtl:font-sans">{pick(stay, "summary", locale)}</p>
            <div className="prose-lodge text-lg text-muted-foreground">
              {pick(stay, "description", locale)
                .split(/\n{2,}/)
                .map((para) => (
                  <p key={para.slice(0, 24)}>{para}</p>
                ))}
            </div>
          </Reveal>

          {stay.amenities.length > 0 && (
            <section className="space-y-6">
              <h2 className="text-3xl">{t("room.amenities")}</h2>
              <RevealGroup className="grid gap-3 sm:grid-cols-2" stagger={0.04}>
                {stay.amenities.map((a) => (
                  <RevealItem key={a.id} className="flex items-center gap-3 rounded-xl border px-4 py-3.5 text-sm">
                    <CatalogueIcon name={a.icon} className="size-5 text-accent-foreground" />
                    {pick(a, "name", locale)}
                  </RevealItem>
                ))}
              </RevealGroup>
            </section>
          )}

          <section className="space-y-6">
            <h2 className="text-3xl">{t("room.rules")}</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {rules.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3 text-sm">
                  <Icon className="mt-0.5 size-4 shrink-0 text-accent-foreground" />
                  {text}
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:row-span-2">
          <div className="mx-auto max-w-lg scroll-mt-24 lg:sticky lg:top-24 lg:max-w-none" id="book">
            <BookingPanel
              stay={{ id: stay.id, slug: stay.slug, maxGuests: stay.max_guests, fromPrice: basePrice(stay) }}
              rules={{
                minNights: lodge.min_nights,
                maxNights: lodge.max_nights,
                taxRate: Number(lodge.tax_rate),
                freeDays: lodge.cancellation_free_days,
              }}
              initial={search}
            />
          </div>
        </aside>

        <section id="reviews" className="min-w-0 scroll-mt-28 space-y-10">
          <h2 className="text-3xl">{t("room.reviewsTitle")}</h2>
          {score.reviews > 0 ? (
            <>
              <ScoreSummary score={score} locale={locale} />
              <RevealGroup className="grid gap-5 md:grid-cols-2">
                {reviews.map((r) => (
                  <RevealItem key={r.id}>
                    <ReviewCard review={r} locale={locale} showStay={false} />
                  </RevealItem>
                ))}
              </RevealGroup>
              {score.reviews > reviews.length && (
                <Button asChild variant="outline" className="rounded-full">
                  <Link href={`/reviews?room=${stay.slug}`}>{t("room.allReviews")}</Link>
                </Button>
              )}
            </>
          ) : (
            <p className="text-muted-foreground">{t("room.noReviews")}</p>
          )}
        </section>
      </Container>

      <section className="border-t bg-secondary/40 py-20">
        <Container className="space-y-10">
          <h2 className="text-3xl sm:text-4xl">{t("room.similar")}</h2>
          <RevealGroup className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {similar.map((a) => (
              <RevealItem key={a.id}>
                <StayCard stay={a} locale={locale} />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <MobileBookBar price={f.money(basePrice(stay))} label={t("room.reserve")} from={t("common.from")} per={t("common.perNight")} />
    </>
  );
}

/** On phones the booking panel sits far down the page; this bar is always in reach. */
function MobileBookBar({ price, label, from, per }: { price: string; label: string; from: string; per: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-4 border-t bg-background/95 px-5 py-3 backdrop-blur lg:hidden">
      <p className="text-sm">
        <span className="text-muted-foreground">{from} </span>
        <span className="font-semibold">{price}</span>
        <span className="text-muted-foreground"> {per}</span>
      </p>
      <Button asChild className="rounded-full px-6">
        <a href="#book">{label}</a>
      </Button>
    </div>
  );
}
