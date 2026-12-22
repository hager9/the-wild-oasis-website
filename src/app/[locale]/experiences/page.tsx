import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CatalogueIcon } from "@/components/catalogue-icon";
import { Reveal, RevealGroup, RevealItem } from "@/components/motion";
import { HeroParallax, Parallax, SplitTitle } from "@/components/site/motion-scenes";
import { DuneLines, GlowOrbs, PalmLine, Sparkle, Starfield } from "@/components/site/scenery";
import { Container, Eyebrow } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCatalogue, photoOf } from "@/lib/catalogue";
import { experienceGroup, type ExperienceGroup } from "@/lib/experiences";
import { formatters, pick } from "@/lib/format";
import { cn } from "@/lib/utils";

export const revalidate = 300;

export async function generateMetadata({ params }: PageProps<"/[locale]/experiences">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "experiences" });
  return { title: t("eyebrow"), description: t("body") };
}

export default async function ExperiencesPage({ params }: PageProps<"/[locale]/experiences">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const f = formatters(locale);
  const { extras, accommodations } = await getCatalogue();
  const inCategory = (slug: string) => accommodations.filter((a) => a.category.slug === slug);

  // The lodge's own photos set the scene for each group.
  const scenes: Record<ExperienceGroup, string> = {
    land: photoOf(inCategory("dune-villas")[0], 1),
    lodge: photoOf(inCategory("palm-garden")[0], 1),
    travel: photoOf(inCategory("lake-pavilions")[1] ?? inCategory("lake-pavilions")[0], 2),
  };
  const hero = photoOf(inCategory("lake-pavilions")[0]);
  const order: ExperienceGroup[] = ["land", "lodge", "travel"];

  return (
    <>
      <HeroParallax src={hero} alt="" className="min-h-[86svh]">
        <Container className="pt-40 pb-16 sm:pb-24">
          <div className="max-w-3xl space-y-5">
            <Reveal y={12}>
              <Eyebrow className="text-chart-3">{t("experiences.eyebrow")}</Eyebrow>
            </Reveal>
            <SplitTitle text={t("experiences.title")} className="text-5xl leading-[1.02] text-balance sm:text-7xl" />
            <Reveal delay={0.4} y={12}>
              <p className="max-w-2xl text-lg leading-relaxed opacity-85">{t("experiences.body")}</p>
            </Reveal>
          </div>
        </Container>
      </HeroParallax>

      {order.map((g, gi) => {
        const items = extras.filter((e) => experienceGroup(e) === g);
        if (!items.length) return null;
        return (
          <section key={g} className={cn("relative isolate overflow-hidden py-20 sm:py-28", gi % 2 === 1 && "bg-secondary/40")}>
            {gi % 2 === 1 ? <GlowOrbs /> : <DuneLines className="-start-[10%] bottom-10 -z-10 h-56 opacity-60" />}
            <Container className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
              <Reveal className={cn("space-y-6 lg:sticky lg:top-28 lg:self-start", gi % 2 === 1 && "lg:order-2")}>
                <Parallax distance={20}>
                  <div className={cn("relative aspect-[4/3] overflow-hidden rounded-[2rem]", gi === 0 && "rounded-se-[8rem]", gi === 1 && "rounded-ss-[8rem]")}>
                    {scenes[g] && <Image src={scenes[g]} alt="" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />}
                  </div>
                </Parallax>
                <div className="space-y-3">
                  <p className="flex items-center gap-3 font-heading text-5xl text-chart-3 rtl:font-sans">
                    0{gi + 1}
                    <Sparkle className="size-5" />
                  </p>
                  <h2 className="text-4xl sm:text-5xl">{t(`experiences.groups.${g}`)}</h2>
                  <p className="text-lg text-muted-foreground">{t(`experiences.groups.${g}_body`)}</p>
                </div>
              </Reveal>
              <RevealGroup className="grid content-start gap-4 sm:grid-cols-2">
                {items.map((e) => (
                  <RevealItem
                    key={e.id}
                    className="group flex flex-col gap-4 rounded-[1.5rem] border bg-card/80 p-6 backdrop-blur transition-all duration-500 hover:-translate-y-1 hover:border-chart-3/60 hover:shadow-xl hover:shadow-chart-3/10"
                  >
                    <span className="flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform duration-500 group-hover:scale-110 group-hover:rotate-12">
                      <CatalogueIcon name={e.icon} className="size-5" />
                    </span>
                    <div className="space-y-2">
                      <h3 className="font-sans text-lg font-semibold tracking-normal">{pick(e, "name", locale)}</h3>
                      <p className="text-sm leading-relaxed text-muted-foreground">{pick(e, "description", locale)}</p>
                    </div>
                    <p className="mt-auto border-t pt-4 text-sm">
                      <span className="font-semibold tabular-nums">{f.money(Number(e.price))}</span>{" "}
                      <span className="text-muted-foreground">{t(`common.pricing.${e.pricing}`)}</span>
                    </p>
                  </RevealItem>
                ))}
              </RevealGroup>
            </Container>
          </section>
        );
      })}

      <section className="relative isolate overflow-hidden bg-[oklch(0.17_0.035_250)] pt-24 pb-48 text-[oklch(0.94_0.015_85)] sm:pb-64">
        <Starfield count={110} seed={13} />
        <PalmLine className="-z-10 text-black/70" />
        <Container className="flex flex-col items-center gap-6 text-center">
          <h2 className="max-w-2xl text-3xl text-balance sm:text-4xl">{t("experiences.add")}</h2>
          <p className="max-w-xl opacity-75">{t("experiences.ask")}</p>
          <Button asChild size="lg" className="rounded-full bg-chart-3 px-8 text-black hover:bg-chart-3/90">
            <Link href="/stays">{t("nav.book")}</Link>
          </Button>
        </Container>
      </section>
    </>
  );
}
