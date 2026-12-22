import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { AuthShell } from "../layout-shell";
import { AuthPageForm } from "../auth-page";

export async function generateMetadata({ params }: PageProps<"/[locale]/sign-up">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return { title: t("signUp"), robots: { index: false } };
}

export default async function Page({ params, searchParams }: PageProps<"/[locale]/sign-up">) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  const t = await getTranslations("auth");
  const raw = (await searchParams).next;
  // Only paths on this site, never another address.
  const next = typeof raw === "string" && raw.startsWith("/") && !raw.startsWith("//") ? raw : "/account";
  return (
    <AuthShell title={t("signUpTitle")} body={t("signUpBody")}>
      <AuthPageForm mode="sign-up" next={next} />
    </AuthShell>
  );
}
