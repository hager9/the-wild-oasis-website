import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Reveal } from "@/components/motion";
import { ProfileForm } from "@/components/site/profile-form";
import { Container, Eyebrow } from "@/components/site/section";
import type { Locale } from "@/i18n/routing";
import { requireGuest } from "@/lib/guest";

export async function generateMetadata({ params }: PageProps<"/[locale]/account/profile">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "meta" });
  return { title: t("profile") };
}

export default async function ProfilePage({ params }: PageProps<"/[locale]/account/profile">) {
  const { locale: raw } = await params;
  const locale = raw as Locale;
  setRequestLocale(locale);
  const t = await getTranslations("account");
  const { user, profile } = await requireGuest(locale, "/account/profile");
  return (
    <Container className="max-w-2xl pt-28 pb-28 sm:pt-32">
      <Reveal className="mb-10 space-y-3">
        <Eyebrow>{t("title")}</Eyebrow>
        <h1 className="text-4xl sm:text-5xl">{t("profile.title")}</h1>
        <p className="text-muted-foreground">{t("profile.body")}</p>
      </Reveal>
      <Reveal delay={0.05}>
        <ProfileForm
          email={user.email ?? ""}
          initial={{
            name: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? "",
            phone: profile?.phone ?? "",
            country: profile?.country_code ?? "",
            marketing: !!profile?.marketing_opt_in,
          }}
        />
      </Reveal>
    </Container>
  );
}
