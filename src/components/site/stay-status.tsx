import { getTranslations } from "next-intl/server";
import type { GuestStay } from "@/lib/guest";
import { cn } from "@/lib/utils";

const tone: Record<GuestStay["status"], string> = {
  pending: "bg-warning/20 text-foreground",
  confirmed: "bg-success/15 text-success",
  checked_in: "bg-info/15 text-info",
  checked_out: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/10 text-destructive",
  no_show: "bg-destructive/10 text-destructive",
};

export async function StayStatus({ status, className }: { status: GuestStay["status"]; className?: string }) {
  const t = await getTranslations("account.status");
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", tone[status], className)}>
      <span className="size-1.5 rounded-full bg-current" />
      {t(status)}
    </span>
  );
}
