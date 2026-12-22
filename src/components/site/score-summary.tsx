import { Star } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { GrowBar } from "@/components/motion";
import type { Locale } from "@/i18n/routing";
import type { lodgeScore } from "@/lib/catalogue";
import { formatters } from "@/lib/format";
import { cn } from "@/lib/utils";

type Score = ReturnType<typeof lodgeScore>;

/** The big number, the spread of stars, and the five detail scores. */
export async function ScoreSummary({ score, locale, className }: { score: Score; locale: Locale; className?: string }) {
  const t = await getTranslations();
  const f = formatters(locale);
  const most = Math.max(1, ...score.stars.map((s) => s.count));

  return (
    <div className={cn("grid gap-8 sm:grid-cols-[auto_1fr] sm:gap-12", className)}>
      <div className="space-y-2">
        <div className="flex items-end gap-2">
          <span className="font-heading text-7xl leading-none rtl:font-sans">{score.rating ? f.number(score.rating, 1) : "—"}</span>
          <Star className="mb-2 size-7 fill-chart-3 text-chart-3" />
        </div>
        <p className="text-sm text-muted-foreground">{t("reviews.basedOn", { count: score.reviews })}</p>
        <ul className="mt-4 grid w-56 gap-1.5">
          {score.stars.map((s, i) => (
            <li key={s.stars} className="flex items-center gap-2 text-xs">
              <span className="w-3 tabular-nums">{f.number(s.stars)}</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <GrowBar share={s.count / most} delay={i * 0.06} className="h-full rounded-full bg-chart-3" />
              </span>
              <span className="w-8 text-end tabular-nums text-muted-foreground">{f.number(s.count)}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid content-center gap-x-10 gap-y-5 sm:grid-cols-2">
        {(Object.keys(score.categories) as (keyof Score["categories"])[]).map((key, i) => {
          const value = score.categories[key] ?? 0;
          return (
            <li key={key} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>{t(`scores.${key}`)}</span>
                <span className="font-medium tabular-nums">{f.number(value, 1)}</span>
              </div>
              <span className="block h-1 overflow-hidden rounded-full bg-muted">
                <GrowBar share={value / 5} delay={0.1 + i * 0.06} className="h-full rounded-full bg-primary" />
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
