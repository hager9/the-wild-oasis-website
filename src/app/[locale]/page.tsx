import { ArrowRight, BadgePercent, CalendarCheck, Clock, Moon, ShieldCheck, Wallet } from "lucide-react";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { CountNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { CollectionPanels, DayInOasis, HeroParallax, Parallax, SplitTitle } from "@/components/site/motion-scenes";
import { ReviewCard } from "@/components/site/review-card";
import { DuneLines, GlowOrbs, PalmLine, Sparkle, SpinBadge, Starfield, WordMarquee } from "@/components/site/scenery";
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
  const [lodge, catalogue, reviews] = await Promise.all([getLodge(), getCatalogue(), getReviews(null, 16, 0, 5)]);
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
  const picks = reviews.filter((r) => r.body.length > 80).slice(0, 12);
  const rowA = picks.filter((_, i) => i % 2 === 0);
  const rowB = picks.filter((_, i) => i % 2 === 1);
  const moments = ([1, 2, 3, 4, 5, 6] as const).map((n) => ({
    time: t(`home.day.m${n}_time`),
    title: t(`home.day.m${n}_title`),
    body: t(`home.day.m${n}_body`),
  }));

  return (
    <>
      {/* Hero */}
      <HeroParallax
        src={photoOf(hero)}
        alt={pick(hero, "name", locale)}
        below={
          <Container className="pb-14 sm:pb-20">
            <Reveal delay={0.7} y={16} className="mt-10 max-w-3xl">
              <SearchBar minNights={lodge.min_nights} maxNights={lodge.max_nights} />
            </Reveal>
            <div className="mt-10 hidden items-center gap-3 text-xs tracking-[0.2em] text-white/60 uppercase sm:flex rtl:tracking-normal">
              <span className="relative h-10 w-px overflow-hidden bg-white/20">
                <span className="absolute inset-0 animate-scroll-cue bg-white motion-reduce:animate-none" />
              </span>
              {t("home.scroll")}
            </div>
          </Container>
        }
        aside={
          <div className="pointer-events-none absolute end-6 bottom-8 hidden text-white/80 lg:block xl:end-12">
            <SpinBadge text={t("home.badge").repeat(2)}>
              <Sparkle className="size-6 text-chart-3" />
            </SpinBadge>
          </div>
        }
      >
        <Container className="pt-40">
          <div className="max-w-4xl space-y-6">
            <Reveal y={16}>
              <Eyebrow className="text-chart-3">{t("home.eyebrow")}</Eyebrow>
            </Reveal>
            <SplitTitle text={pick(lodge, "tagline", locale)} delay={0.15} className="text-5xl leading-[0.98] text-balance sm:text-7xl lg:text-8xl" />
            <Reveal delay={0.5} y={16}>
              <p className="max-w-xl text-lg leading-relaxed text-pretty text-white/80">{t("home.heroBody")}</p>
            </Reveal>
          </div>
        </Container>
      </HeroParallax>

      {/* A band of the oasis in words */}
      <section aria-hidden className="relative overflow-hidden border-b bg-secondary/60 py-7">
        <WordMarquee words={t("home.marquee").split("|")} className="font-heading text-3xl text-foreground/80 italic sm:text-4xl rtl:font-sans rtl:not-italic" />
      </section>

      {/* The lodge */}
      <section className="relative isolate overflow-hidden py-24 sm:py-32">
        <DuneLines className="-start-[10%] top-1/2 -z-10 h-80 -translate-y-1/2 opacity-70" lines={9} />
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
            <RevealGroup className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border bg-border">
              {[
                { n: accommodations.length, label: t("home.stats.homes") },
                { n: categories.length, label: t("home.stats.collections") },
                { n: score.rating ?? 0, label: t("home.stats.rating"), digits: 1 },
                { n: 200, label: t("home.stats.springs"), suffix: "+" },
              ].map((s) => (
                <RevealItem key={s.label} className="bg-background/90 p-5 backdrop-blur">
                  <CountNumber value={s.n} digits={s.digits} suffix={s.suffix} className="block font-heading text-4xl text-shine rtl:font-sans" />
                  <span className="text-sm text-muted-foreground">{s.label}</span>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
          <div className="relative h-[34rem] sm:h-[42rem]">
            <Parallax distance={30} className="absolute inset-y-0 start-0 w-[72%]">
              <Reveal className="relative h-full overflow-hidden rounded-[2rem] rounded-ss-[10rem]">
                <Image src={photoOf(storyA)} alt={pick(storyA, "name", locale)} fill sizes="(min-width: 1024px) 36vw, 72vw" className="object-cover" />
              </Reveal>
            </Parallax>
            <Parallax distance={80} className="absolute end-0 bottom-6 w-[52%]">
              <Reveal delay={0.2} y={60} className="overflow-hidden rounded-[2rem] border-8 border-background shadow-2xl">
                <div className="relative aspect-[3/4]">
                  <Image src={photoOf(storyB, 1)} alt={pick(storyB, "name", locale)} fill sizes="(min-width: 1024px) 26vw, 52vw" className="object-cover" />
                </div>
              </Reveal>
            </Parallax>
            <div className="absolute -end-4 top-4 hidden text-accent-foreground sm:block">
              <SpinBadge text={t("home.badge").repeat(2)} className="size-28 sm:size-28">
                <span className="font-heading text-2xl rtl:font-sans">2009</span>
              </SpinBadge>
            </div>
          </div>
        </Container>
      </section>

      {/* Collections */}
      <section className="relative isolate overflow-hidden bg-secondary/50 py-24 sm:py-32">
        <GlowOrbs />
        <Container className="space-y-14">
          <SectionHeading
            eyebrow={t("home.collectionsEyebrow")}
            title={t("home.collectionsTitle")}
            body={t("home.collectionsBody")}
            action={
              <Button asChild variant="outline" className="rounded-full bg-background/60 backdrop-blur">
                <Link href="/stays">{t("common.viewAll")}</Link>
              </Button>
            }
          />
          <Reveal>
            <CollectionPanels
              panels={categories.map((c) => {
                const homes = inCategory(c.slug);
                return {
                  href: `/stays?collection=${c.slug}`,
                  photo: photoOf(homes[0]),
                  name: pick(c, "name", locale),
                  body: pick(c, "description", locale),
                  meta: `${t("home.collectionHomes", { count: homes.length })} · ${t("common.fromPrice", { price: f.money(Math.min(...homes.map(basePrice))) })}`,
                };
              })}
            />
          </Reveal>
        </Container>
      </section>

      {/* A day in the oasis */}
      <section className="py-24 sm:py-32">
        <Container className="space-y-14">
          <SectionHeading eyebrow={t("home.day.eyebrow")} title={t("home.day.title")} body={t("home.day.body")} />
          <DayInOasis moments={moments} label={t("home.day.label")} />
        </Container>
      </section>

      {/* Featured */}
      <section className="relative isolate overflow-hidden border-t py-24 sm:py-32">
        <DuneLines className="-start-[10%] bottom-0 -z-10 h-64 opacity-60" />
        <Container className="space-y-14">
          <SectionHeading eyebrow={t("home.featuredEyebrow")} title={t("home.featuredTitle")} />
          <RevealGroup className="grid gap-x-6 gap-y-12 md:grid-cols-3">
            {featured.map((a, i) => (
              <RevealItem key={a.id} className={i === 1 ? "md:mt-16" : undefined}>
                <StayCard stay={a} locale={locale} size="lg" />
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* After dark: experiences under the stars */}
      <section className="relative isolate overflow-hidden bg-[oklch(0.17_0.035_250)] py-24 text-[oklch(0.94_0.015_85)] sm:py-32">
        <Starfield count={140} seed={3} />
        <GlowOrbs tone="night" />
        <div aria-hidden className="absolute end-[8%] top-16 -z-10 size-24 rounded-full bg-[oklch(0.95_0.02_90)] opacity-90 shadow-[0_0_80px_30px_oklch(0.95_0.02_90/0.25)] sm:size-32" />
        <PalmLine className="-z-10 text-black/70" />
        <Container className="space-y-16">
          <div className="max-w-3xl space-y-5">
            <Eyebrow className="text-chart-3">{t("home.nightEyebrow")}</Eyebrow>
            <SplitTitle as="h2" text={t("home.nightTitle")} className="text-5xl leading-[1.02] text-balance sm:text-7xl" />
            <Reveal delay={0.2}>
              <p className="max-w-xl text-lg leading-relaxed opacity-75">{t("home.nightBody")}</p>
            </Reveal>
          </div>
          <div className="grid items-start gap-14 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-8">
              <Reveal className="space-y-3">
                <h3 className="text-3xl">{t("home.experiencesTitle")}</h3>
                <p className="opacity-70">{t("home.experiencesBody")}</p>
              </Reveal>
              <RevealGroup className="grid gap-3 sm:grid-cols-2">
                {[...land, ...atLodge].map((e) => (
                  <RevealItem
                    key={e.id}
                    className="group space-y-3 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm transition-colors hover:border-chart-3/50 hover:bg-white/[0.08]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex size-11 items-center justify-center rounded-full bg-chart-3/15 text-chart-3 transition-transform duration-500 group-hover:rotate-12">
                        <CatalogueIcon name={e.icon} className="size-5" />
                      </span>
                      <span className="text-sm tabular-nums opacity-80">
                        {f.money(Number(e.price))} <span className="opacity-70">{t(`common.pricing.${e.pricing}`)}</span>
                      </span>
                    </div>
                    <h4 className="font-sans text-lg font-medium tracking-normal">{pick(e, "name", locale)}</h4>
                    <p className="line-clamp-3 text-sm leading-relaxed opacity-65">{pick(e, "description", locale)}</p>
                  </RevealItem>
                ))}
              </RevealGroup>
              <Button asChild className="rounded-full bg-chart-3 text-black hover:bg-chart-3/90">
                <Link href="/experiences">{t("home.experiencesLink")}</Link>
              </Button>
            </div>
            <Parallax distance={50} className="relative hidden lg:block">
              <div className="relative aspect-[4/5] overflow-hidden rounded-t-full rounded-b-[2rem] border border-white/10">
                <Image src={photoOf(lake)} alt={pick(lake, "name", locale)} fill sizes="40vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[oklch(0.17_0.035_250)] via-transparent to-transparent" />
              </div>
            </Parallax>
          </div>
        </Container>
        <div className="h-24 sm:h-40" />
      </section>

      {/* Reviews */}
      <section className="relative isolate overflow-hidden py-24 sm:py-32">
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
        </Container>
        <div className="mt-14 space-y-5">
          {[rowA, rowB].map((row, r) => (
            <div key={r} className="flex overflow-hidden mask-edges" dir="ltr">
              <div className={`flex w-max gap-5 ${r ? "animate-marquee-reverse" : "animate-marquee"} hover:[animation-play-state:paused] motion-reduce:animate-none`}>
                {[...row, ...row].map((rv, i) => (
                  <div key={`${rv.id}-${i}`} aria-hidden={i >= row.length} className="w-[22rem] shrink-0 sm:w-[26rem]" dir={locale === "ar" ? "rtl" : "ltr"}>
                    <ReviewCard review={rv} locale={locale} clamp />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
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
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background shadow-sm">
                  <Icon className="size-4.5 text-accent-foreground" />
                </span>
                {text}
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      {/* Final call: sunset over the dunes */}
      <section className="relative isolate overflow-hidden py-32 text-white sm:py-48">
        <Image src={photoOf(dune, 1)} alt={pick(dune, "name", locale)} fill sizes="100vw" className="-z-20 animate-drift object-cover motion-reduce:animate-none" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[oklch(0.35_0.08_40/0.55)] via-black/45 to-black/80" />
        <PalmLine className="-z-10 text-black/80" />
        <Container>
          <Reveal className="mx-auto max-w-2xl space-y-7 text-center">
            <Sparkle className="mx-auto size-8 animate-spin-slow text-chart-3 motion-reduce:animate-none" />
            <SplitTitle as="h2" text={t("home.ctaTitle")} className="text-5xl leading-tight text-balance sm:text-7xl" />
            <p className="text-lg text-white/80">{t("home.ctaBody")}</p>
            <Button asChild size="lg" className="h-13 rounded-full bg-chart-3 px-9 text-base text-black shadow-[0_0_40px_oklch(0.76_0.11_82/0.45)] hover:bg-chart-3/90">
              <Link href="/stays">{t("nav.book")}</Link>
            </Button>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
