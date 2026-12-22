import { BedDouble, Maximize2, Star, Users } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { basePrice, type Accommodation } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";
import { cn } from "@/lib/utils";

export type StayOffer = { available: boolean; total: number; nights: number } | null;

/** One home: photos that change on hover, the essentials, and its price. */
export async function StayCard({
  stay,
  locale,
  offer,
  query,
  priority,
  size = "md",
  tooSmall,
}: {
  stay: Accommodation;
  locale: Locale;
  offer?: StayOffer;
  query?: string;
  priority?: boolean;
  size?: "md" | "lg";
  tooSmall?: boolean;
}) {
  const t = await getTranslations();
  const f = formatters(locale);
  const photos = [stay.cover_photo_url, ...stay.photos.map((p) => p.url)].filter((u, i, all): u is string => !!u && all.indexOf(u) === i);
  const nightly = basePrice(stay);
  const discount = Number(stay.discount_percent);
  const muted = (offer && !offer.available) || tooSmall;

  return (
    <Link
      href={`/stays/${stay.slug}${query ? `?${query}` : ""}`}
      className={cn("group block rounded-2xl outline-offset-4", muted && "opacity-60 grayscale-[35%]")}
    >
      <div className={cn("relative overflow-hidden rounded-2xl bg-muted", size === "lg" ? "aspect-[4/5]" : "aspect-[4/3]")}>
        {photos[0] && (
          <Image
            src={photos[0]}
            alt={pick(stay, "name", locale)}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105"
          />
        )}
        {photos[1] && (
          <Image
            src={photos[1]}
            alt=""
            fill
            sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
            className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100"
          />
        )}
        <div className="absolute inset-x-0 top-0 flex justify-between gap-2 p-3">
          <span className="rounded-full bg-black/45 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
            {pick(stay.category, "name", locale)}
          </span>
          {discount > 0 && (
            <span className="rounded-full bg-chart-3 px-3 py-1 text-[11px] font-semibold text-black">
              {t("stays.discount", { percent: f.percent(discount / 100) })}
            </span>
          )}
        </div>
        {offer && !offer.available && (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-background/90 px-3 py-1.5 text-center text-xs font-medium backdrop-blur">
            {t("stays.booked")}
          </span>
        )}
        {tooSmall && (!offer || offer.available) && (
          <span className="absolute inset-x-3 bottom-3 rounded-full bg-background/90 px-3 py-1.5 text-center text-xs font-medium backdrop-blur">
            {t("stays.tooSmall", { count: stay.max_guests })}
          </span>
        )}
      </div>

      <div className="space-y-2 pt-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className={cn("leading-tight text-balance", size === "lg" ? "text-2xl" : "text-xl")}>{pick(stay, "name", locale)}</h3>
          {stay.scores && stay.scores.reviews > 0 && (
            <span className="mt-1 flex shrink-0 items-center gap-1 text-sm">
              <Star className="size-3.5 fill-chart-3 text-chart-3" />
              <span className="font-medium tabular-nums">{f.number(Number(stay.scores.rating), 1)}</span>
              <span className="text-muted-foreground">({f.number(stay.scores.reviews)})</span>
            </span>
          )}
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{pick(stay, "summary", locale)}</p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Users className="size-3.5" />
            {t("common.upTo", { count: stay.max_guests })}
          </span>
          <span className="flex items-center gap-1.5">
            <BedDouble className="size-3.5" />
            {t("common.bedrooms", { count: stay.bedrooms })}
          </span>
          {stay.size_sqm && (
            <span className="flex items-center gap-1.5">
              <Maximize2 className="size-3.5" />
              {t("common.sqm", { size: f.number(stay.size_sqm) })}
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-1.5 pt-1">
          {offer && offer.available ? (
            <>
              <span className="text-lg font-semibold tabular-nums">{f.money(offer.total)}</span>
              <span className="text-sm text-muted-foreground">{t("stays.forDates", { nights: offer.nights })}</span>
            </>
          ) : (
            <>
              <span className="text-sm text-muted-foreground">{t("common.from")}</span>
              <span className="text-lg font-semibold tabular-nums">{f.money(nightly)}</span>
              {discount > 0 && <span className="text-sm text-muted-foreground line-through">{f.money(Number(stay.base_price))}</span>}
              <span className="text-sm text-muted-foreground">{t("common.perNight")}</span>
            </>
          )}
        </div>
      </div>
    </Link>
  );
}
