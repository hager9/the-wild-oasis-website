import { createServerClient } from "@supabase/ssr";
import createIntlMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "@/i18n/routing";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

const intl = createIntlMiddleware(routing);

/**
 * Picks the language (from the URL, a cookie or the browser) and keeps a
 * signed-in guest's session fresh. Pages decide for themselves who may see
 * them; this only refreshes cookies.
 */
export default async function proxy(request: NextRequest) {
  const response = intl(request);

  if (request.cookies.getAll().some((c) => c.name.startsWith("sb-"))) {
    const db = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          for (const { name, value, options } of list) response.cookies.set(name, value, options);
        },
      },
    });
    await db.auth.getUser();
  }
  return response;
}

export const config = {
  // Everything except Next's own files, API routes and files with an extension.
  matcher: ["/((?!api|_next|_vercel|auth/callback|.*\\..*).*)"],
};
