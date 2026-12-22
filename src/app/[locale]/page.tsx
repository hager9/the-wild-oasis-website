import { ArrowRight, BadgePercent, CalendarCheck, Clock, Moon, ShieldCheck, Wallet } from "lucide-react";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { CountNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { ReviewCard } from "@/components/site/review-card";
import { ScoreSummary } from "@/components/site/score-summary";
import { SearchBar } from "@/components/site/search-bar";
import { Container, Eyebrow, SectionHeading } from "@/components/site/section";
import { StayCard } from "@/components/site/stay-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { basePrice, getCatalogue, getLodge, getReviews, lodgeScore, photoOf } from "@/lib/catalogue";
import { experienceGroup } from "@/lib/experiences";
import { formatters, pick } from "@/lib/format";

export const revalidate = 300;

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const f = formatters(locale);
  const [lodge, catalogue, reviews] = await Promise.all([getLodge(), getCatalogue(), getReviews(null, 9, 0, 5)]);
  const { accommodations, categories, extras } = catalogue;
  const score = lodgeScore(accommodations);

  const inCategory = (slug: string) => accommodations.filter((a) => a.category.slug === slug);
  const hero = inCategory("signature")[0] ?? accommodations[0];
  const storyA = inCategory("kershef-suites")[0] ?? accommodations[1];
  const storyB = inCategory("palm-garden")[1] ?? accommodations[2];
  const lake = inCategory("lake-pavilions")[0] ?? accommodations[3];
  const dune = inCategory("dune-villas")[0] ?? accommodations[4];

  // One favourite per collection: the best-rated home with a fair number of reviews.
  const featured = categories
    .map((c) =>
      inCategory(c.slug)
        .filter((a) => (a.scores?.reviews ?? 0) >= 5)
        .sort((a, b) => Number(b.scores?.rating ?? 0) - Number(a.scores?.rating ?? 0))[0],
    )
    .filter(Boolean)
    .slice(0, 3);

  const land = extras.filter((e) => experienceGroup(e) === "land");
  const atLodge = extras.filter((e) => experienceGroup(e) === "lodge").slice(0, 3);
  const picks = reviews.filter((r) => r.body.length > 80).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-black text-white">
        <Image
          src={photoOf(hero)}
          alt={pick(hero, "name", locale)}
          fill
          priority
          sizes="100vw"
          quality={80}
          className="-z-10 animate-drift object-cover opacity-90 motion-reduce:animate-none"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/45" />
        <Container className="pt-40 pb-14 sm:pb-20">
          <Reveal className="max-w-4xl space-y-6" y={40}>
            <Eyebrow className="text-chart-3">{t("home.eyebrow")}</Eyebrow>
            <h1 className="text-5xl leading-[0.98] text-balance sm:text-7xl lg:text-8xl">{pick(lodge, "tagline", locale)}</h1>
            <p className="max-w-xl text-lg leading-relaxed text-pretty text-white/80">{t("home.heroBody")}</p>
          </Reveal>
          <Reveal delay={0.25} className="mt-10 max-w-3xl">
            <SearchBar minNights={lodge.min_nights} maxNights={lodge.max_nights} />
          </Reveal>
        </Container>
      </section>

      {/* The lodge */}
      <section className="py-24 sm:py-32">
        <Container className="grid items-center gap-16 lg:grid-cols-2">
          <div className="space-y-8">
            <SectionHeading eyebrow={t("home.storyEyebrow")} title={t("home.storyTitle")} />
            <Reveal delay={0.1} className="prose-lodge space-y-4 text-lg text-muted-foreground">
              <p>{t("home.storyBody1")}</p>
              <p>{t("home.storyBody2")}</p>
            </Reveal>
            <Reveal delay={0.15}>
              <Link href="/siwa" className="group inline-flex items-center gap-2 font-medium text-accent-foreground">
                {t("home.storyLink")}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
              </Link>
            </Reveal>
            <RevealGroup className="grid grid-cols-2 gap-x-8 gap-y-6 border-t pt-8">
              {[
                { n: accommodations.length, label: t("home.stats.homes") },
                { n: categories.length, label: t("home.stats.collections") },
                { n: score.rating ?? 0, label: t("home.stats.rating"), digits: 1 },
                { n: 200, label: t("home.stats.springs"), suffix: "+" },
              ].map((s) => (
                <RevealItem key={s.label}>
                  <CountNumber value={s.n} digits={s.digits} suffix={s.suffix} className="block font-heading text-4xl rtl:font-sans" />
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
          <div className="relative h-[34rem] sm:h-[40rem]">
            <Reveal className="absolute inset-y-0 start-0 w-[72%] overflow-hidden rounded-[2rem]">
              <Image src={photoOf(storyA)} alt={pick(storyA, "name", locale)} fill sizes="(min-width: 1024px) 36vw, 72vw" className="object-cover" />
            </Reveal>
            <Reveal delay={0.2} y={60} className="absolute end-0 bottom-10 w-[52%] overflow-hidden rounded-[2rem] border-8 border-background shadow-2xl">
              <div className="relative aspect-[3/4]">
                <Image src={photoOf(storyB, 1)} alt={pick(storyB, "name", locale)} fill sizes="(min-width: 1024px) 26vw, 52vw" className="object-cover" />
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Collections */}
      <section className="bg-secondary/50 py-24 sm:py-32">
        <Container className="space-y-14">
          <SectionHeading
            eyebrow={t("home.collectionsEyebrow")}
            title={t("home.collectionsTitle")}
            body={t("home.collectionsBody")}
            action={
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/stays">{t("common.viewAll")}</Link>
              </Button>
            }
          />
          <RevealGroup className="grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {categories.map((c, i) => {
              const homes = inCategory(c.slug);
              const from = Math.min(...homes.map(basePrice));
              return (
                <RevealItem key={c.id} className={i < 2 ? "lg:col-span-3" : "lg:col-span-2"}>
                  <Link
                    href={`/stays?collection=${c.slug}`}
                    className="group relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] text-white sm:aspect-[5/6]"
                  >
                    <Image
                      src={photoOf(homes[0])}
                      alt={pick(c, "name", locale)}
                      fill
                      sizes="(min-width: 1024px) 50vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition-transform duration-[1.4s] ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 space-y-2 p-6 sm:p-7">
                      <p className="text-xs font-medium tracking-[0.16em] text-white/70 uppercase rtl:tracking-normal">
                        {t("home.collectionHomes", { count: homes.length })} · {t("common.fromPrice", { price: f.money(from) })}
                      </p>
                      <h3 className="text-3xl leading-tight">{pick(c, "name", locale)}</h3>
                      <p className="line-clamp-2 max-w-md text-sm text-white/80">{pick(c, "description", locale)}</p>
                    </div>
                  </Link>
                </RevealItem>
              );
            })}
          </RevealGroup>
        </Container>
      </section>

      {/* Featured */}
      <section className="py-24 sm:py-32">
        <Container className="space-y-14">
          <SectionHeading eyebrow={t("home.featuredEyebrow")} title={t("home.featuredTitle")} />
          <RevealGroup className="grid gap-x-6 gap-y-12 md:grid-cols-3">
            {featured.map((a) => (
              <RevealItem key={a.id}>
                <StayCard stay={a} locale={locale} size="lg" />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Experiences */}
      <section className="relative isolate overflow-hidden bg-[oklch(0.22_0.035_165)] py-24 text-[oklch(0.94_0.015_85)] sm:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] lg:aspect-[4/5]">
            <Image src={photoOf(lake, 1)} alt={pick(lake, "name", locale)} fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          </div>
          <div className="space-y-10">
            <Reveal className="space-y-4">
              <Eyebrow className="text-chart-3">{t("home.experiencesEyebrow")}</Eyebrow>
              <h2 className="text-4xl leading-[1.05] text-balance sm:text-5xl">{t("home.experiencesTitle")}</h2>
              <p className="text-lg leading-relaxed opacity-75">{t("home.experiencesBody")}</p>
            </Reveal>
            <RevealGroup className="divide-y divide-white/10 border-y border-white/10">
              {[...land, ...atLodge].map((e) => (
                <RevealItem key={e.id} className="flex items-start gap-5 py-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-chart-3">
                    <CatalogueIcon name={e.icon} className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <h3 className="font-sans text-lg font-medium tracking-normal">{pick(e, "name", locale)}</h3>
                      <span className="text-sm tabular-nums opacity-80">
                        {f.money(Number(e.price))} <span className="opacity-70">{t(`common.pricing.${e.pricing}`)}</span>
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed opacity-70">{pick(e, "description", locale)}</p>
                  </div>
                </RevealItem>
              ))}
            </RevealGroup>
            <Button asChild variant="secondary" className="rounded-full">
              <Link href="/experiences">{t("home.experiencesLink")}</Link>
            </Button>
          </div>
        </Container>
      </section>

      {/* Reviews */}
      <section className="py-24 sm:py-32">
        <Container className="space-y-14">
          <SectionHeading
            eyebrow={t("home.reviewsEyebrow")}
            title={t("home.reviewsTitle")}
            action={
              <Button asChild variant="outline" className="rounded-full">
                <Link href="/reviews">{t("home.reviewsLink")}</Link>
              </Button>
            }
          />
          <Reveal>
            <ScoreSummary score={score} locale={locale} />
          </Reveal>
          <RevealGroup className="grid gap-5 md:grid-cols-3">
            {picks.map((r) => (
              <RevealItem key={r.id}>
                <ReviewCard review={r} locale={locale} clamp />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Good to know */}
      <section className="border-y bg-secondary/40">
        <Container className="py-14">
          <h2 className="sr-only">{t("home.plan.title")}</h2>
          <RevealGroup className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {[
              { icon: Clock, text: t("home.plan.checkIn", { time: f.time(lodge.check_in_time) }) },
              { icon: Moon, text: t("home.plan.checkOut", { time: f.time(lodge.check_out_time) }) },
              { icon: CalendarCheck, text: t("home.plan.nights", { min: f.number(lodge.min_nights), max: f.number(lodge.max_nights) }) },
              { icon: ShieldCheck, text: t("home.plan.cancel", { days: lodge.cancellation_free_days }) },
              { icon: Wallet, text: t("home.plan.pay") },
              { icon: BadgePercent, text: t("home.plan.direct") },
            ].map(({ icon: Icon, text }) => (
              <RevealItem key={text} className="flex items-center gap-3 text-sm">
                <Icon className="size-5 shrink-0 text-accent-foreground" />
                {text}
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Final call */}
      <section className="relative isolate overflow-hidden py-32 text-white sm:py-44">
        <Image src={photoOf(dune, 2)} alt={pick(dune, "name", locale)} fill sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-black/55" />
        <Container>
          <Reveal className="mx-auto max-w-2xl space-y-6 text-center">
            <h2 className="text-5xl leading-tight text-balance sm:text-6xl">{t("home.ctaTitle")}</h2>
            <p className="text-lg text-white/80">{t("home.ctaBody")}</p>
            <Button asChild size="lg" className="h-12 rounded-full bg-chart-3 px-8 text-base text-black hover:bg-chart-3/90">
              <Link href="/stays">{t("nav.book")}</Link>
            </Button>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
