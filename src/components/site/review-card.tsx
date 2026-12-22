import { MessageSquareReply } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Flag } from "@/components/flag";
import { Stars } from "@/components/stars";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { PublicReview } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";
import { cn } from "@/lib/utils";

const LANGS = ["en", "ar", "fr", "de", "it", "es"] as const;

/** A guest's review, in the language they wrote it, with the lodge's reply. */
export async function ReviewCard({
  review,
  locale,
  showStay = true,
  clamp = false,
  className,
}: {
  review: PublicReview;
  locale: Locale;
  showStay?: boolean;
  clamp?: boolean;
  className?: string;
}) {
  const t = await getTranslations("reviews");
  const f = formatters(locale);
  const lang = (LANGS as readonly string[]).includes(review.language) ? (review.language as (typeof LANGS)[number]) : "en";
  const dir = lang === "ar" ? "rtl" : "ltr";
  const month = review.stayed_on ? f.date(review.stayed_on, "month") : null;

  return (
    <article className={cn("flex h-full flex-col gap-4 rounded-2xl border bg-card p-6", className)}>
      <header className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-secondary font-heading text-sm font-semibold rtl:font-sans">
            {review.guest_name?.[0] ?? "G"}
          </span>
          <div className="grid gap-0.5">
            <span className="flex items-center gap-2 text-sm font-medium">
              {review.guest_name}
              <Flag code={review.guest_country} />
            </span>
            {month && (
              <span className="text-xs text-muted-foreground">
                {review.nights ? t("stayedNights", { nights: review.nights, date: month }) : t("stayed", { date: month })}
              </span>
            )}
          </div>
        </div>
        <Stars value={review.rating} />
      </header>

      <div lang={lang} dir={dir} className="space-y-2">
        {review.title && <h3 className="font-sans text-base font-semibold tracking-normal">{review.title}</h3>}
        <p className={cn("text-sm leading-relaxed text-muted-foreground", clamp && "line-clamp-5")}>{review.body}</p>
      </div>
      {lang !== locale && <p className="text-[11px] text-muted-foreground/80">{t("translated", { language: t(`languages.${lang}`) })}</p>}

      {review.reply && !clamp && (
        <div className="rounded-xl bg-secondary/60 p-4 text-sm">
          <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold">
            <MessageSquareReply className="size-3.5 rtl:-scale-x-100" />
            {t("reply")}
          </p>
          <p className="leading-relaxed text-muted-foreground">{review.reply}</p>
        </div>
      )}

      {showStay && (
        <footer className="mt-auto pt-2">
          <Link href={`/stays/${review.accommodation_slug}`} className="text-xs font-medium text-accent-foreground hover:underline">
            {pick({ name_en: review.accommodation_name_en, name_ar: review.accommodation_name_ar }, "name", locale)}
          </Link>
        </footer>
      )}
    </article>
  );
}
