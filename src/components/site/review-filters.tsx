"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Pick a home and a minimum rating; both live in the address so results can be shared. */
export function ReviewFilters({ rooms, room, stars }: { rooms: { slug: string; name: string }[]; room: string; stars: number }) {
  const t = useTranslations("reviews");
  const router = useRouter();
  const go = (next: { room?: string; stars?: number }) => {
    const q = new URLSearchParams();
    const r = next.room ?? room;
    const s = next.stars ?? stars;
    if (r) q.set("room", r);
    if (s > 1) q.set("stars", String(s));
    const qs = q.toString();
    router.replace(qs ? `/reviews?${qs}` : "/reviews", { scroll: false });
  };
  return (
    <div className="flex flex-wrap gap-3">
      <Select value={room || "all"} onValueChange={(v) => go({ room: v === "all" ? "" : v })}>
        <SelectTrigger className="h-10 min-w-52 rounded-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("filterRoom")}</SelectItem>
          {rooms.map((r) => (
            <SelectItem key={r.slug} value={r.slug}>
              {r.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={String(stars)} onValueChange={(v) => go({ stars: Number(v) })}>
        <SelectTrigger className="h-10 min-w-40 rounded-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="1">{t("filterAll")}</SelectItem>
          {[5, 4, 3].map((n) => (
            <SelectItem key={n} value={String(n)}>
              {n === 5 ? "★★★★★" : t("filterStars", { count: n })}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
