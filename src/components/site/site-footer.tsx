import { Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { BrandLockup } from "@/components/brand";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getLodge } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";

import { ADMIN_URL } from "@/lib/site";

export async function SiteFooter() {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const f = formatters(locale);
  const lodge = await getLodge();

  return (
    <footer className="relative overflow-hidden bg-[oklch(0.22_0.035_165)] text-[oklch(0.92_0.015_85)]">
      <div className="pointer-events-none absolute -end-24 -top-24 size-96 rounded-full bg-chart-3/10 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
        <div className="space-y-4">
          <BrandLockup name={t("brand.name")} place={t("brand.place")} />
          <p className="max-w-xs text-sm leading-relaxed opacity-75">{pick(lodge, "tagline", locale) || t("footer.tagline")}</p>
          <p className="text-xs opacity-60">
            {t("footer.checkTimes", { in: f.time(lodge.check_in_time), out: f.time(lodge.check_out_time) })}
          </p>
        </div>

        <FooterColumn title={t("footer.explore")}>
          <FooterLink href="/stays">{t("nav.stays")}</FooterLink>
          <FooterLink href="/experiences">{t("nav.experiences")}</FooterLink>
          <FooterLink href="/siwa">{t("nav.siwa")}</FooterLink>
          <FooterLink href="/reviews">{t("nav.reviews")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("footer.stay")}>
          <FooterLink href="/account">{t("nav.account")}</FooterLink>
          <FooterLink href="/account/profile">{t("nav.profile")}</FooterLink>
          <FooterLink href="/siwa#faq">{t("siwa.faqTitle")}</FooterLink>
          <FooterLink href="/siwa#getting-here">{t("siwa.gettingTitle")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("footer.contact")}>
          {lodge.email && (
            <a href={`mailto:${lodge.email}`} className="flex items-center gap-2 opacity-80 transition-opacity hover:opacity-100">
              <Mail className="size-4 shrink-0 opacity-70" />
              {lodge.email}
            </a>
          )}
          {lodge.phone && (
            <a href={`tel:${lodge.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 opacity-80 transition-opacity hover:opacity-100">
              <Phone className="size-4 shrink-0 opacity-70" />
              <span dir="ltr">{lodge.phone}</span>
            </a>
          )}
          <p className="flex items-start gap-2 opacity-80">
            <MapPin className="mt-0.5 size-4 shrink-0 opacity-70" />
            {pick(lodge, "address", locale)}
          </p>
        </FooterColumn>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-5 text-xs opacity-60 sm:px-8">
          <p>{t("footer.rights", { year: new Date().getFullYear() })}</p>
          <div className="flex gap-5">
            <a href="https://unsplash.com" target="_blank" rel="noreferrer" className="hover:opacity-100">
              {t("footer.photos")}
            </a>
            <a href={ADMIN_URL} target="_blank" rel="noreferrer" className="hover:opacity-100">
              {t("footer.console")}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-4">
      <h2 className="font-sans text-xs font-semibold tracking-[0.18em] uppercase opacity-60 rtl:tracking-normal">{title}</h2>
      <div className="grid gap-2.5 text-sm">{children}</div>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="w-fit opacity-80 transition-opacity hover:opacity-100">
      {children}
    </Link>
  );
}
