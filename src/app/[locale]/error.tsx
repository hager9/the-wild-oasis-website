"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations();
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-5 px-5 pt-28 pb-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <TriangleAlert className="size-7" />
      </span>
      <h1 className="text-4xl">{t("errors.errorTitle")}</h1>
      <p className="text-muted-foreground">{t("errors.errorBody")}</p>
      <Button size="lg" className="rounded-full" onClick={reset}>
        {t("common.tryAgain")}
      </Button>
    </section>
  );
}
