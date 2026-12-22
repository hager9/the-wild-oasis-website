import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RevealGroup, RevealItem } from "@/components/motion";
import { ReviewCard } from "@/components/site/review-card";
import { ReviewFilters } from "@/components/site/review-filters";
import { ScoreSummary } from "@/components/site/score-summary";
import { Container, PageIntro } from "@/components/site/section";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCatalogue, getReviews, lodgeScore } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";

const PAGE = 12;

export async function generateMetadata({ params }: PageProps<"/[locale]/reviews">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "reviews" });
  return { title: t("eyebrow"), description: t("body") };
}

export default async function ReviewsPage({ params, searchParams }: PageProps<"/[locale]/reviews">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("reviews");
  const f = formatters(locale);
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

  const { accommodations } = await getCatalogue();
  const stay = accommodations.find((a) => a.slug === one(sp.room));
  const stars = Math.min(5, Math.max(1, Number.parseInt(one(sp.stars), 10) || 1));
  const page = Math.max(1, Number.parseInt(one(sp.page), 10) || 1);

  // One more than a page tells us whether there's a next one.
  const rows = await getReviews(stay?.id ?? null, PAGE + 1, (page - 1) * PAGE, stars);
  const reviews = rows.slice(0, PAGE);
  const hasNext = rows.length > PAGE;
  const score = lodgeScore(stay ? [stay] : accommodations);

  const pageHref = (p: number) => {
    const q = new URLSearchParams();
    if (stay) q.set("room", stay.slug);
    if (stars > 1) q.set("stars", String(stars));
    if (p > 1) q.set("page", String(p));
    const qs = q.toString();
    return qs ? `/reviews?${qs}` : "/reviews";
  };

  return (
    <>
      <PageIntro eyebrow={t("eyebrow")} title={t("title")} body={t("body")} />
      <Container className="space-y-12 pb-28">
        {score.reviews > 0 && <ScoreSummary score={score} locale={locale} />}
        <div className="sticky top-16 z-20 -mx-2 flex flex-wrap items-center justify-between gap-3 bg-background/90 px-2 py-3 backdrop-blur">
          <ReviewFilters rooms={accommodations.map((a) => ({ slug: a.slug, name: pick(a, "name", locale) }))} room={stay?.slug ?? ""} stars={stars} />
          {stay && (
            <Button asChild variant="link" className="px-0">
              <Link href={`/stays/${stay.slug}`}>{pick(stay, "name", locale)} →</Link>
            </Button>
          )}
        </div>
        {reviews.length ? (
          <RevealGroup key={`${stay?.slug}-${stars}-${page}`} className="columns-1 gap-5 md:columns-2 xl:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
            {reviews.map((r) => (
              <RevealItem key={r.id}>
                <ReviewCard review={r} locale={locale} showStay={!stay} />
              </RevealItem>
            ))}
          </RevealGroup>
        ) : (
          <p className="rounded-[1.5rem] border border-dashed p-12 text-center text-muted-foreground">{t("none")}</p>
        )}
        {(page > 1 || hasNext) && (
          <nav className="flex items-center justify-center gap-3">
            <Button asChild={page > 1} variant="outline" className="rounded-full" disabled={page <= 1}>
              {page > 1 ? (
                <Link href={pageHref(page - 1)}>
                  <ChevronLeft className="rtl:-scale-x-100" />
                  {t("previous")}
                </Link>
              ) : (
                <span>
                  <ChevronLeft className="rtl:-scale-x-100" />
                  {t("previous")}
                </span>
              )}
            </Button>
            <span className="px-3 text-sm text-muted-foreground">{t("page", { page: f.number(page) })}</span>
            <Button asChild={hasNext} variant="outline" className="rounded-full" disabled={!hasNext}>
              {hasNext ? (
                <Link href={pageHref(page + 1)}>
                  {t("next")}
                  <ChevronRight className="rtl:-scale-x-100" />
                </Link>
              ) : (
                <span>
                  {t("next")}
                  <ChevronRight className="rtl:-scale-x-100" />
                </span>
              )}
            </Button>
          </nav>
        )}
      </Container>
    </>
  );
}
