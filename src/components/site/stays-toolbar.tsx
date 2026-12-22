"use client";

import { ArrowDownUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useRouter } from "@/i18n/navigation";

const SORTS = ["recommended", "price_asc", "price_desc", "rating", "size"] as const;

/** The sort menu; it rewrites the URL so the choice survives a refresh or a shared link. */
export function SortMenu({ value, query }: { value: string; query: string }) {
  const t = useTranslations("stays");
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <Select
      value={value}
      onValueChange={(v) => {
        const q = new URLSearchParams(query);
        if (v === "recommended") q.delete("sort");
        else q.set("sort", v);
        start(() => router.replace(`/stays?${q.toString()}`, { scroll: false }));
      }}
    >
      <SelectTrigger className="w-52 rounded-full" aria-label={t("sort")} data-pending={pending || undefined}>
        <ArrowDownUp className="size-4 opacity-60" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {SORTS.map((s) => (
          <SelectItem key={s} value={s}>
            {t(`sorts.${s}`)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
