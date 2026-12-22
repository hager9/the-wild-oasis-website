"use client";

import { Loader2, MailCheck, Sparkles } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DEMO_GUEST } from "@/lib/site";
import { browserDb } from "@/lib/supabase/browser";
import { cn } from "@/lib/utils";

type Mode = "sign-in" | "sign-up";

function authError(message: string, code?: string) {
  const m = `${code ?? ""} ${message}`.toLowerCase();
  if (m.includes("invalid login") || m.includes("invalid_credentials")) return "invalid";
  if (m.includes("already registered") || m.includes("user_already_exists")) return "exists";
  if (m.includes("password") && (m.includes("least") || m.includes("weak"))) return "weak";
  if (m.includes("rate") || m.includes("too many")) return "rate";
  if (m.includes("not confirmed") || m.includes("email_not_confirmed")) return "unconfirmed";
  if (m.includes("email")) return "email";
  return "generic";
}

/** Email and password, to sign in or create a guest account; calls onDone once signed in. */
export function AuthForm({
  initialMode = "sign-in",
  onDone,
  next = "/account",
  compact,
}: {
  initialMode?: Mode;
  onDone: () => void;
  next?: string;
  compact?: boolean;
}) {
  const t = useTranslations("auth");
  const locale = useLocale();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState(initialMode === "sign-in" ? (DEMO_GUEST?.email ?? "") : "");
  const [password, setPassword] = useState(initialMode === "sign-in" ? (DEMO_GUEST?.password ?? "") : "");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("email");
    if (mode === "sign-up" && name.trim().length < 2) return setError("name");
    if (mode === "sign-up" && password.length < 8) return setError("weak");
    setBusy(true);
    const db = browserDb();
    try {
      if (mode === "sign-in") {
        const { error } = await db.auth.signInWithPassword({ email: email.trim(), password });
        if (error) return setError(authError(error.message, error.code));
        onDone();
      } else {
        const { data, error } = await db.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim(), account: "guest" },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(`/${locale}${next}`)}`,
          },
        });
        if (error) return setError(authError(error.message, error.code));
        // Supabase answers a sign-up for an existing email with a user that has no identities.
        if (data.user && data.user.identities?.length === 0) return setError("exists");
        if (!data.session) return setSentTo(email.trim());
        await db.rpc("save_my_profile", { p_full_name: name.trim() });
        onDone();
      }
    } finally {
      setBusy(false);
    }
  };

  if (sentTo)
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border bg-secondary/40 p-8 text-center">
        <MailCheck className="size-8 text-primary" />
        <h2 className="font-sans text-lg font-semibold tracking-normal">{t("checkEmail")}</h2>
        <p className="text-sm text-muted-foreground">{t("checkEmailBody", { email: sentTo })}</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {mode === "sign-in" && DEMO_GUEST && email === DEMO_GUEST.email && (
        <p className="flex items-start gap-2 rounded-xl bg-accent/60 px-4 py-3 text-sm text-accent-foreground">
          <Sparkles className="mt-0.5 size-4 shrink-0" />
          <span>
            <strong className="font-semibold">{t("demoTitle")}</strong> {t("demoBody")}
          </span>
        </p>
      )}
      {mode === "sign-up" && (
        <div className="space-y-2">
          <Label htmlFor="auth-name">{t("fullName")}</Label>
          <Input id="auth-name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="h-11" />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="auth-email">{t("email")}</Label>
        <Input
          id="auth-email"
          type="email"
          dir="ltr"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="h-11"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="auth-password">{t("password")}</Label>
        <Input
          id="auth-password"
          type="password"
          dir="ltr"
          autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="h-11"
        />
        {mode === "sign-up" && <p className="text-xs text-muted-foreground">{t("passwordHint")}</p>}
      </div>
      {error && (
        <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {t(`errors.${error as "generic"}`)}
        </p>
      )}
      <Button type="submit" size="lg" disabled={busy} className={cn("h-12 w-full rounded-full text-base", compact && "h-11")}>
        {busy && <Loader2 className="animate-spin" />}
        {mode === "sign-in" ? t("submitSignIn") : t("submitSignUp")}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {mode === "sign-in" ? t("noAccount") : t("haveAccount")}{" "}
        <button
          type="button"
          className="font-medium text-foreground underline-offset-4 hover:underline"
          onClick={() => {
            setMode(mode === "sign-in" ? "sign-up" : "sign-in");
            setError(null);
            if (mode === "sign-in" && DEMO_GUEST && email === DEMO_GUEST.email) {
              setEmail("");
              setPassword("");
            }
          }}
        >
          {mode === "sign-in" ? t("toSignUp") : t("toSignIn")}
        </button>
      </p>
    </form>
  );
}
