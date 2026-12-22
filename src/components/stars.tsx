import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** A rating out of five as stars, filled to the nearest whole star. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${value} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star key={i} className={cn("size-3.5", i < Math.round(value) ? "fill-chart-3 text-chart-3" : "text-muted-foreground/30")} />
      ))}
    </span>
  );
}
