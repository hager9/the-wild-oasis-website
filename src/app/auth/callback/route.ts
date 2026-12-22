import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/env";

/** Where the email confirmation link lands: swap the code for a session, then go on. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const raw = url.searchParams.get("next") ?? "/en/account";
  const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/en/account";

  if (code) {
    const store = await cookies();
    const db = createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      cookies: {
        getAll: () => store.getAll(),
        setAll: (list) => list.forEach(({ name, value, options }) => store.set(name, value, options)),
      },
    });
    const { data } = await db.auth.exchangeCodeForSession(code);
    const name = (data.user?.user_metadata?.full_name as string | undefined)?.trim();
    if (data.user && name) await db.rpc("save_my_profile", { p_full_name: name });
  }
  return NextResponse.redirect(new URL(next, url.origin));
}
