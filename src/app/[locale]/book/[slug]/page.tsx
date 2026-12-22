import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/motion";
import { BookingFlow } from "@/components/site/booking-flow";
import { Container, Eyebrow } from "@/components/site/section";
import type { Locale } from "@/i18n/routing";
import { getAccommodation, getCatalogue, getLodge } from "@/lib/catalogue";
import { pick } from "@/lib/format";
import { parseSearch } from "@/lib/search";

export async function generateMetadata({ params }: PageProps<"/[locale]/book/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const stay = await getAccommodation(slug);
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return { title: t("book", { name: stay ? pick(stay, "name", locale as Locale) : "" }), robots: { index: false } };
}

export default async function BookPage({ params, searchParams }: PageProps<"/[locale]/book/[slug]">) {
  const { locale: raw, slug } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const stay = await getAccommodation(slug);
  if (!stay) notFound();
  const t = await getTranslations("book");
  const [lodge, { extras }] = await Promise.all([getLodge(), getCatalogue()]);
  const search = parseSearch(await searchParams);

  return (
    <Container className="pt-28 pb-24 sm:pt-32">
      <Reveal className="mb-10 space-y-3">
        <Eyebrow>{pick(stay, "name", locale)}</Eyebrow>
        <h1 className="text-4xl sm:text-5xl">{t("title")}</h1>
      </Reveal>
      <BookingFlow
        stay={{
          id: stay.id,
          slug: stay.slug,
          name_en: stay.name_en,
          name_ar: stay.name_ar,
          category_en: stay.category.name_en,
          category_ar: stay.category.name_ar,
          photo: stay.cover_photo_url ?? stay.photos[0]?.url ?? null,
          maxGuests: stay.max_guests,
        }}
        extras={extras.map((e) => ({ ...e, price: Number(e.price) }))}
        rules={{
          minNights: lodge.min_nights,
          maxNights: lodge.max_nights,
          taxRate: Number(lodge.tax_rate),
          freeDays: lodge.cancellation_free_days,
          checkInTime: lodge.check_in_time,
        }}
        initial={search}
      />
    </Container>
  );
}
