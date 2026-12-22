import { cn } from "@/lib/utils";

/** A country's flag from its ISO code. */
export function Flag({ code, className }: { code: string | null | undefined; className?: string }) {
  if (!code) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`https://flagcdn.com/${code.toLowerCase()}.svg`}
      alt=""
      loading="lazy"
      className={cn("inline-block h-3 w-4.5 shrink-0 rounded-[2px] object-cover ring-1 ring-black/10", className)}
    />
  );
}
