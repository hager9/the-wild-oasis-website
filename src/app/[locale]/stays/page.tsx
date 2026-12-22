import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { RevealGroup, RevealItem } from "@/components/motion";
import { SearchBar } from "@/components/site/search-bar";
import { Container, PageIntro } from "@/components/site/section";
import { StayCard, type StayOffer } from "@/components/site/stay-card";
import { SortMenu } from "@/components/site/stays-toolbar";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { basePrice, getCatalogue, getLodge, type Accommodation } from "@/lib/catalogue";
import { nightsBetween, pick } from "@/lib/format";
import { parseSearch, searchQuery } from "@/lib/search";
import { publicDb } from "@/lib/supabase/public";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/[locale]/stays">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return { title: t("stays") };
}

export default async function StaysPage({ params, searchParams }: PageProps<"/[locale]/stays">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations();
  const search = parseSearch(await searchParams);
  const [lodge, { accommodations, categories }] = await Promise.all([getLodge(), getCatalogue()]);

  const party = search.adults + search.children;
  const nights = search.checkIn && search.checkOut ? nightsBetween(search.checkIn, search.checkOut) : 0;
  const offers = new Map<number, StayOffer>();
  if (search.checkIn && search.checkOut) {
    const { data } = await publicDb.rpc("stay_search", { p_check_in: search.checkIn, p_check_out: search.checkOut });
    for (const row of data ?? []) {
      offers.set(row.accommodation_id, { available: row.available, total: Number(row.nights_total), nights });
    }
  }

  const collection = categories.find((c) => c.slug === search.collection);
  const inView = accommodations.filter((a) => !collection || a.category_id === collection.id);
  const fits = (a: Accommodation) => a.max_guests >= party;
  const free = (a: Accommodation) => offers.get(a.id)?.available ?? true;
  const price = (a: Accommodation) => offers.get(a.id)?.total ?? basePrice(a);
  const sorted = [...inView].sort((a, b) => {
    // Homes you can actually book come first, whatever the sort.
    const rank = (x: Accommodation) => (free(x) && fits(x) ? 0 : 1);
    if (rank(a) !== rank(b)) return rank(a) - rank(b);
    switch (search.sort) {
      case "price_asc":
        return price(a) - price(b);
      case "price_desc":
        return price(b) - price(a);
      case "rating":
        return Number(b.scores?.rating ?? 0) - Number(a.scores?.rating ?? 0);
      case "size":
        return (b.size_sqm ?? 0) - (a.size_sqm ?? 0);
      default:
        return a.sort_order - b.sort_order;
    }
  });
  const bookable = sorted.filter((a) => free(a) && fits(a)).length;
  const query = searchQuery(search);
  const fullQuery = searchQuery(search, { collection: search.collection, sort: search.sort === "recommended" ? undefined : search.sort });

  return (
    <>
      <PageIntro eyebrow={t("stays.eyebrow")} title={t("stays.title")} body={t("stays.body")}>
        <div className="mt-10 max-w-3xl">
          <SearchBar
            key={query}
            variant="solid"
            initial={search}
            minNights={lodge.min_nights}
            maxNights={lodge.max_nights}
          />
        </div>
      </PageIntro>

      <Container className="pb-28">
        <div className="sticky top-18 z-30 -mx-5 mb-10 flex flex-wrap items-center justify-between gap-4 border-b bg-background/90 px-5 py-4 backdrop-blur-xl sm:-mx-8 sm:px-8">
          <nav className="no-scrollbar -my-1 flex gap-2 overflow-x-auto py-1" aria-label={t("common.collection")}>
            <Chip href={`/stays?${searchQuery(search, { sort: search.sort === "recommended" ? undefined : search.sort })}`} active={!collection}>
              {t("stays.all")}
            </Chip>
            {categories.map((c) => (
              <Chip
                key={c.id}
                href={`/stays?${searchQuery(search, { collection: c.slug, sort: search.sort === "recommended" ? undefined : search.sort })}`}
                active={collection?.id === c.id}
              >
                {pick(c, "name", locale)}
              </Chip>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {search.checkIn ? t("stays.available", { count: bookable }) : t("stays.results", { count: sorted.length })}
            </p>
            <SortMenu value={search.sort} query={fullQuery} />
          </div>
        </div>

        {search.checkIn && bookable === 0 && (
          <div className="mb-12 flex flex-col items-center gap-3 rounded-3xl border border-dashed p-10 text-center">
            <SearchX className="size-8 text-muted-foreground" />
            <h2 className="text-2xl">{t("stays.noneTitle")}</h2>
            <p className="max-w-md text-muted-foreground">{t("stays.noneBody")}</p>
            <Button asChild variant="outline" className="mt-2 rounded-full">
              <Link href="/stays">{t("stays.clearFilters")}</Link>
            </Button>
          </div>
        )}

        <RevealGroup key={fullQuery} className="grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3" stagger={0.05}>
          {sorted.map((a, i) => (
            <RevealItem key={a.id}>
              <StayCard
                stay={a}
                locale={locale}
                offer={offers.get(a.id)}
                query={query}
                priority={i < 3}
                tooSmall={!fits(a)}
              />
            </RevealItem>
          ))}
        </RevealGroup>

        <p className="mt-16 text-center text-xs text-muted-foreground">
          {t("stays.priceNote")} · {t("common.freeCancellation", { days: lodge.cancellation_free_days })} · {t("common.payOnArrival")}
        </p>
      </Container>
    </>
  );
}

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "shrink-0 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors",
        active ? "border-foreground bg-foreground text-background" : "hover:border-foreground/40",
      )}
    >
      {children}
    </Link>
  );
}
