import { Bus, Car, Droplets, Leaf, Mail, MapPin, Phone, Plane, Sun, Users, Utensils } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CountNumber, Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { Faq } from "@/components/site/faq";
import { HeroParallax, Parallax, RouteMap, SplitTitle } from "@/components/site/motion-scenes";
import { DuneLines, PalmLine, Starfield, Sun as SkySun, WordMarquee } from "@/components/site/scenery";
import { Container, Eyebrow } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/routing";
import { getCatalogue, getLodge, photoOf } from "@/lib/catalogue";
import { pick } from "@/lib/format";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[locale]/siwa">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "siwa" });
  return { title: t("eyebrow"), description: t("intro") };
}

export default async function SiwaPage({ params }: PageProps<"/[locale]/siwa">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("siwa");
  const tHome = await getTranslations("home");
  const [lodge, { accommodations }] = await Promise.all([getLodge(), getCatalogue()]);
  const inCategory = (slug: string) => accommodations.filter((a) => a.category.slug === slug);
  const hero = photoOf(inCategory("dune-villas")[1] ?? inCategory("dune-villas")[0]);
  const lodgeA = photoOf(inCategory("kershef-suites")[1] ?? inCategory("kershef-suites")[0], 1);
  const lodgeB = photoOf(inCategory("signature")[0], 2);

  const facts = [
    { value: 300000, suffix: "", label: t("facts.palms") },
    { value: 200, suffix: "+", label: t("facts.springs") },
    { value: 750, suffix: " km", label: t("facts.cairo") },
    { value: 18, suffix: " m", label: t("facts.below") },
  ];
  const eco = [
    { icon: Sun, text: t("eco.sun") },
    { icon: Droplets, text: t("eco.water") },
    { icon: Leaf, text: t("eco.walls") },
    { icon: Utensils, text: t("eco.food") },
    { icon: Users, text: t("eco.people") },
  ];
  const when = (["winter", "spring", "summer", "festival"] as const).map((k) => ({
    key: k,
    when: t(`seasons.${k}`),
    title: t(`seasons.${k}_title`),
    body: t(`seasons.${k}_body`),
  }));
  const getting = [
    { icon: Car, title: t("getting.cairo_title"), body: t("getting.cairo_body") },
    { icon: Plane, title: t("getting.matruh_title"), body: t("getting.matruh_body") },
    { icon: Bus, title: t("getting.bus_title"), body: t("getting.bus_body") },
  ];
  const faq = [1, 2, 3, 4, 5, 6].map((n) => ({
    q: t(`faq.q${n}` as "faq.q1"),
    a: n === 2 ? t("faq.a2", { days: lodge.cancellation_free_days }) : t(`faq.a${n}` as "faq.a1"),
  }));
  const address = pick(lodge, "address", locale);
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "Siwa Oasis, Egypt")}`;

  return (
    <>
      <HeroParallax src={hero} alt="" className="min-h-[92svh]">
        <Container className="pt-40 pb-16 sm:pb-24">
          <div className="max-w-4xl space-y-6">
            <Reveal y={12}>
              <Eyebrow className="text-chart-3">{t("eyebrow")}</Eyebrow>
            </Reveal>
            <SplitTitle text={t("title")} className="text-5xl leading-[1.02] text-balance sm:text-7xl" />
            <Reveal delay={0.4} y={12}>
              <p className="max-w-2xl text-lg leading-relaxed opacity-85">{t("intro")}</p>
            </Reveal>
          </div>
        </Container>
      </HeroParallax>

      <section className="relative isolate overflow-hidden border-b py-16">
        <DuneLines className="-start-[10%] top-1/2 -z-10 h-40 -translate-y-1/2 opacity-60" lines={5} />
        <Container>
          <RevealGroup className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            {facts.map((fact) => (
              <RevealItem key={fact.label} className="space-y-1">
                <div className="font-heading text-4xl tabular-nums sm:text-5xl rtl:font-sans">
                  <CountNumber value={fact.value} />
                  {fact.suffix}
                </div>
                <p className="text-sm text-muted-foreground">{fact.label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="space-y-6">
            <h2 className="text-4xl sm:text-5xl">{t("lodgeTitle")}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">{t("lodgeBody1")}</p>
            <p className="text-lg leading-relaxed text-muted-foreground">{t("lodgeBody2")}</p>
          </Reveal>
          <div className="grid grid-cols-5 gap-4">
            <Parallax distance={25} className="col-span-3">
              <Reveal className="relative aspect-[3/4] overflow-hidden rounded-t-full rounded-b-[2rem]">
                {lodgeA && <Image src={lodgeA} alt="" fill sizes="30vw" className="object-cover" />}
              </Reveal>
            </Parallax>
            <Parallax distance={70} className="col-span-2 mt-16">
              <Reveal delay={0.1} className="relative aspect-[3/5] overflow-hidden rounded-[2rem]">
                {lodgeB && <Image src={lodgeB} alt="" fill sizes="20vw" className="object-cover" />}
              </Reveal>
            </Parallax>
          </div>
        </Container>
      </section>

      <section className="relative isolate overflow-hidden bg-[oklch(0.2_0.035_165)] pt-24 pb-44 text-[oklch(0.94_0.015_85)] sm:pt-28 sm:pb-64">
        <Starfield count={80} seed={5} />
        <PalmLine className="-z-10 text-black/60" />
        <Container className="space-y-12">
          <h2 className="text-4xl sm:text-5xl">{t("ecoTitle")}</h2>
          <RevealGroup className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {eco.map(({ icon: Icon, text }) => (
              <RevealItem key={text} className="space-y-4 rounded-[1.5rem] border border-white/10 bg-white/[0.05] p-6 backdrop-blur-sm transition-colors hover:border-chart-3/40">
                <Icon className="size-6 text-chart-3" />
                <p className="text-sm leading-relaxed opacity-85">{text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <section className="py-24 sm:py-32">
        <Container className="space-y-12">
          <h2 className="text-4xl sm:text-5xl">{t("seasonsTitle")}</h2>
          <RevealGroup className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {when.map((s) => (
              <RevealItem key={s.key} className="overflow-hidden rounded-[1.5rem] border bg-card">
                <div className="relative h-28 overflow-hidden" style={{ background: SKIES[s.key] }}>
                  <SkySun night={s.key === "festival"} className={s.key === "summer" ? "absolute top-5 left-1/2 size-12 -translate-x-1/2" : "absolute top-8 right-8 size-9"} />
                  {s.key === "festival" && <Starfield count={24} seed={9} shooting={false} className="z-0" />}
                  <svg aria-hidden viewBox="0 0 300 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full">
                    <path d="M0 40 C 60 18, 110 30, 160 34 S 250 14, 300 28 V60 H0 Z" fill="var(--color-card)" />
                  </svg>
                </div>
                <div className="space-y-3 p-6 pt-3">
                <p className="text-xs font-medium tracking-[0.18em] text-accent-foreground uppercase">{s.when}</p>
                <h3 className="text-2xl leading-tight">{s.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
        </Container>
      </section>

      <section id="getting-here" className="scroll-mt-24 bg-secondary/40 py-24 sm:py-28">
        <Container className="space-y-12">
          <h2 className="text-4xl sm:text-5xl">{t("gettingTitle")}</h2>
          <div className="grid items-start gap-6 lg:grid-cols-[1.25fr_1fr]">
          <Reveal>
            <RouteMap
              stops={[
                { name: t("route.cairo"), note: t("route.cairo_note") },
                { name: t("route.matruh"), note: t("route.matruh_note") },
                { name: t("route.siwa"), note: t("route.siwa_note") },
              ]}
            />
          </Reveal>
          <RevealGroup className="grid gap-4">
            {getting.map(({ icon: Icon, title, body }) => (
              <RevealItem key={title} className="flex gap-4 rounded-[1.5rem] border bg-card p-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                  <Icon className="size-5" />
                </span>
                <div className="space-y-1">
                  <h3 className="font-sans text-lg font-semibold tracking-normal">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>
          </div>
        </Container>
      </section>

      <section aria-hidden className="overflow-hidden border-y bg-secondary/60 py-6">
        <WordMarquee words={tHome("marquee").split("|")} className="font-heading text-3xl text-foreground/75 italic rtl:font-sans rtl:not-italic" reverse />
      </section>

      <section id="faq" className="scroll-mt-24 py-24 sm:py-32">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <h2 className="text-4xl sm:text-5xl">{t("faqTitle")}</h2>
          <Faq items={faq} />
        </Container>
      </section>

      <section id="contact" className="scroll-mt-24 border-t py-24">
        <Container className="grid gap-12 lg:grid-cols-2">
          <Reveal className="space-y-4">
            <h2 className="text-4xl sm:text-5xl">{t("contactTitle")}</h2>
            <p className="max-w-md text-lg text-muted-foreground">{t("contactBody")}</p>
          </Reveal>
          <dl className="space-y-6">
            {lodge.email && (
              <Contact icon={Mail} label={t("email")}>
                <a href={`mailto:${lodge.email}`} className="hover:underline" dir="ltr">
                  {lodge.email}
                </a>
              </Contact>
            )}
            {lodge.phone && (
              <Contact icon={Phone} label={t("phone")}>
                <a href={`tel:${lodge.phone.replace(/\s/g, "")}`} className="hover:underline" dir="ltr">
                  {lodge.phone}
                </a>
              </Contact>
            )}
            <Contact icon={MapPin} label={t("address")}>
              <span className="block">{address}</span>
              <Button asChild variant="link" className="h-auto px-0">
                <a href={mapUrl} target="_blank" rel="noreferrer">
                  {t("map")}
                </a>
              </Button>
            </Contact>
          </dl>
        </Container>
      </section>
    </>
  );
}

/** The sky above each season's card. */
const SKIES = {
  winter: "linear-gradient(180deg, #9cc9e6, #e8f2f4)",
  spring: "linear-gradient(180deg, #f3b8a1, #fbe3c4)",
  summer: "linear-gradient(180deg, #f0b25a, #f7dca3)",
  festival: "linear-gradient(180deg, #0d1530, #2b3a66)",
} as const;

function Contact({ icon: Icon, label, children }: { icon: typeof Mail; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary">
        <Icon className="size-5" />
      </span>
      <div>
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="text-lg">{children}</dd>
      </div>
    </div>
  );
}
