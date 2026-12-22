"use client";

import { CalendarDays, Languages, LogOut, Menu, Moon, Sun, UserRound } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { BrandLockup } from "@/components/brand";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { initials, useSessionUser } from "@/hooks/use-session";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { browserDb } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

const links = [
  { href: "/stays", key: "stays" },
  { href: "/experiences", key: "experiences" },
  { href: "/siwa", key: "siwa" },
  { href: "/reviews", key: "reviews" },
] as const;

/** Pages that open on a full-bleed photo, where the header starts see-through. */
const overPhoto = (path: string) => path === "/" || path === "/experiences" || path === "/siwa";

export function SiteHeader() {
  const t = useTranslations();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const clear = overPhoto(pathname) && !scrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-[background-color,box-shadow,color,backdrop-filter] duration-500",
        clear
          ? "bg-transparent text-white"
          : "border-b border-border/60 bg-background/85 text-foreground shadow-[0_1px_0_0_transparent] backdrop-blur-xl",
      )}
    >
      <a
        href="#main"
        className="sr-only rounded-md bg-background px-3 py-2 text-foreground focus:not-sr-only focus:absolute focus:start-4 focus:top-3"
      >
        {t("nav.skip")}
      </a>
      <div className="mx-auto flex h-18 max-w-7xl items-center gap-6 px-5 sm:px-8">
        <Link href="/" className="me-auto rounded-md outline-offset-4" aria-label={t("brand.name")}>
          <BrandLockup name={t("brand.name")} place={t("brand.place")} />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label={t("nav.menu")}>
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(`${l.href}/`);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm font-medium transition-opacity hover:opacity-100",
                  active ? "opacity-100" : "opacity-75",
                )}
              >
                {t(`nav.${l.key}`)}
                {active && (
                  <motion.span
                    layoutId="nav-underline"
                    className="absolute inset-x-3.5 -bottom-0.5 h-px bg-current"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1">
          <LanguageToggle className="hidden sm:inline-flex" />
          <ThemeToggle />
          <AccountMenu clear={clear} />
          <Button asChild size="sm" className={cn("ms-2 hidden rounded-full px-4 md:inline-flex", clear && "bg-white text-black hover:bg-white/90")}>
            <Link href="/stays">{t("nav.book")}</Link>
          </Button>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label={t("nav.menu")}>
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(22rem,90vw)] gap-0">
              <SheetHeader>
                <SheetTitle>
                  <BrandLockup name={t("brand.name")} place={t("brand.place")} />
                </SheetTitle>
              </SheetHeader>
              <nav className="grid gap-1 px-4 py-4">
                {links.map((l, i) => (
                  <motion.div
                    key={l.href}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i + 0.1 }}
                  >
                    <Link
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="block rounded-lg px-3 py-3 font-heading text-2xl tracking-tight hover:bg-muted rtl:font-sans"
                    >
                      {t(`nav.${l.key}`)}
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mt-auto grid gap-3 border-t p-4">
                <Button asChild className="rounded-full" size="lg">
                  <Link href="/stays" onClick={() => setOpen(false)}>
                    {t("nav.book")}
                  </Link>
                </Button>
                <LanguageToggle className="justify-center" onDone={() => setOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

/** One click to the other language, on the same page with the same search. */
function LanguageToggle({ className, onDone }: { className?: string; onDone?: () => void }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const other = locale === "en" ? "ar" : "en";
  return (
    <Button
      variant="ghost"
      size="sm"
      lang={other}
      className={cn("gap-1.5", className)}
      aria-label={t("languageLabel")}
      onClick={() => {
        onDone?.();
        router.replace(`${pathname}${window.location.search}`, { locale: other, scroll: false });
      }}
    >
      <Languages className="size-4" />
      {other === "ar" ? "العربية" : "English"}
    </Button>
  );
}

function ThemeToggle() {
  const t = useTranslations("nav");
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme is only known in the browser
  useEffect(() => setMounted(true), []);
  const dark = mounted && resolvedTheme === "dark";
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={dark ? t("themeLight") : t("themeDark")}
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="relative overflow-hidden"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={dark ? "sun" : "moon"}
          initial={{ y: -16, opacity: 0, rotate: -45 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          exit={{ y: 16, opacity: 0, rotate: 45 }}
          transition={{ duration: 0.25 }}
          className="flex"
        >
          {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </motion.span>
      </AnimatePresence>
    </Button>
  );
}

function AccountMenu({ clear }: { clear: boolean }) {
  const t = useTranslations("nav");
  const user = useSessionUser();
  const router = useRouter();

  if (user === undefined) return <span className="size-9" aria-hidden />;
  if (!user)
    return (
      <Button asChild variant="ghost" size="sm" className="gap-1.5">
        <Link href="/sign-in">
          <UserRound className="size-4" />
          <span className="hidden sm:inline">{t("signIn")}</span>
        </Link>
      </Button>
    );

  const name = (user.user_metadata?.full_name as string | undefined) ?? user.email ?? "";
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label={t("account")}>
          <span
            className={cn(
              "flex size-8 items-center justify-center rounded-full text-xs font-semibold",
              clear ? "bg-white/20 text-white" : "bg-primary text-primary-foreground",
            )}
          >
            {initials(name, "G")}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground">{user.email}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/account">
            <CalendarDays />
            {t("account")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/account/profile">
            <UserRound />
            {t("profile")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={async () => {
            await browserDb().auth.signOut();
            router.push("/");
            router.refresh();
          }}
        >
          <LogOut className="rtl:-scale-x-100" />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
