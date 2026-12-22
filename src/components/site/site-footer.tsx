import { Mail, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { BrandLockup } from "@/components/brand";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getLodge } from "@/lib/catalogue";
import { formatters, pick } from "@/lib/format";

import { DuneLines, PalmLine, Starfield } from "@/components/site/scenery";
import { ADMIN_URL } from "@/lib/site";

export async function SiteFooter() {
  const t = await getTranslations();
  const locale = (await getLocale()) as Locale;
  const f = formatters(locale);
  const lodge = await getLodge();

  return (
    <footer className="relative isolate overflow-hidden bg-[oklch(0.2_0.035_165)] text-[oklch(0.92_0.015_85)]">
      <Starfield count={60} seed={21} shooting={false} className="opacity-60" />
      <div className="pointer-events-none absolute -end-24 -top-24 -z-10 size-96 rounded-full bg-chart-3/10 blur-3xl" />
      <DuneLines className="-start-[10%] top-0 -z-10 h-40 text-white/[0.06]" lines={5} />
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
      {/* The name, large, sinking into the sand. */}
      <div aria-hidden className="relative -z-10 -mb-[3vw] select-none overflow-hidden px-5 sm:px-8">
        <p className="bg-gradient-to-b from-white/14 to-transparent bg-clip-text text-center font-heading text-[15vw] leading-none whitespace-nowrap text-transparent rtl:font-sans">
          {t("brand.name")}
        </p>
        <PalmLine className="text-black/30" />
      </div>
      <div className="relative border-t border-white/10 bg-[oklch(0.2_0.035_165)]">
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
    <Link
      href={href}
      className="w-fit bg-gradient-to-r from-chart-3 to-chart-3 bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 opacity-80 transition-all duration-500 hover:bg-[length:100%_1px] hover:opacity-100 rtl:bg-right-bottom"
    >
      {children}
    </Link>
  );
}
