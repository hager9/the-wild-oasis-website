"use client";

import { useRouter } from "@/i18n/navigation";
import { AuthForm } from "@/components/site/auth-form";

/** The form on the sign-in and sign-up pages; afterwards, on to where the guest was going. */
export function AuthPageForm({ mode, next }: { mode: "sign-in" | "sign-up"; next: string }) {
  const router = useRouter();
  return (
    <AuthForm
      initialMode={mode}
      next={next}
      onDone={() => {
        router.replace(next);
        router.refresh();
      }}
    />
  );
}
