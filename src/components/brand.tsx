import { cn } from "@/lib/utils";

/** A palm over a dune under a low sun: the lodge's mark. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("size-9 shrink-0", className)}>
      <circle cx="20" cy="20" r="19" className="fill-chart-3/20" />
      <circle cx="26.5" cy="15" r="5" className="fill-chart-3" />
      <path d="M3 29c6-4.5 12-5.5 18-3.5S32 29 37 27v4.5A19 19 0 0 1 20 39 19 19 0 0 1 3 31.5Z" className="fill-chart-3/70" />
      <path
        d="M15.2 28.5c.3-4.6.2-8.8-.9-12.8m.9-.4c-2.3-1.8-5.3-2-7.6-.9m7.6.9c-.6-2.9-2.6-4.6-5.2-5m5.2 5c1-2.7 3.2-4.1 5.9-4m-5.9 4c2.7-.9 5.3 0 7 1.8"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="stroke-current"
      />
    </svg>
  );
}

export function BrandLockup({ name, place, className }: { name: string; place?: string; className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="grid leading-tight">
        <span className="font-heading text-lg font-semibold tracking-tight rtl:font-sans rtl:tracking-normal">{name}</span>
        {place && <span className="text-[11px] tracking-wide opacity-70">{place}</span>}
      </span>
    </span>
  );
}
