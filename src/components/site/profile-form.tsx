"use client";

import { Loader2, LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { CountryPicker } from "@/components/country-picker";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRouter } from "@/i18n/navigation";
import { browserDb } from "@/lib/supabase/browser";

export function ProfileForm({
  email,
  initial,
}: {
  email: string;
  initial: { name: string; phone: string; country: string; marketing: boolean };
}) {
  const t = useTranslations();
  const router = useRouter();
  const [p, setP] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (p.name.trim().length < 2) return setError(t("book.errors.profile"));
    setBusy(true);
    setError(null);
    const { error } = await browserDb().rpc("save_my_profile", {
      p_full_name: p.name.trim(),
      p_phone: p.phone.trim() || undefined,
      p_country_code: p.country || undefined,
      p_marketing_opt_in: p.marketing,
    });
    setBusy(false);
    if (error) return setError(error.hint === "phone" ? t("book.errors.phone") : t("account.errors.generic"));
    toast.success(t("account.profile.saved"));
    router.refresh();
  };

  const signOut = async () => {
    await browserDb().auth.signOut();
    router.replace("/");
    router.refresh();
  };

  return (
    <form onSubmit={save} className="space-y-6 rounded-[1.75rem] border bg-card p-6 sm:p-8" noValidate>
      <div className="space-y-2">
        <Label htmlFor="p-email">{t("account.profile.email")}</Label>
        <Input id="p-email" dir="ltr" value={email} disabled className="h-11" />
        <p className="text-xs text-muted-foreground">{t("account.profile.emailHint")}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="p-name">{t("book.fullName")}</Label>
        <Input id="p-name" autoComplete="name" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} className="h-11" />
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="p-phone">
            {t("book.phone")} <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
          </Label>
          <Input id="p-phone" type="tel" dir="ltr" autoComplete="tel" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} className="h-11" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="p-country">
            {t("book.country")} <span className="font-normal text-muted-foreground">({t("common.optional")})</span>
          </Label>
          <CountryPicker id="p-country" value={p.country} onChange={(c) => setP({ ...p, country: c })} />
        </div>
      </div>
      <label className="flex items-center gap-3 text-sm">
        <Checkbox checked={p.marketing} onCheckedChange={(v) => setP({ ...p, marketing: v === true })} />
        {t("book.marketing")}
      </label>
      {error && <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-6">
        <Button type="submit" size="lg" disabled={busy} className="rounded-full px-8">
          {busy && <Loader2 className="animate-spin" />}
          {t("common.save")}
        </Button>
        <Button type="button" variant="ghost" onClick={signOut} className="rounded-full">
          <LogOut className="rtl:-scale-x-100" />
          {t("account.profile.signOut")}
        </Button>
      </div>
    </form>
  );
}
