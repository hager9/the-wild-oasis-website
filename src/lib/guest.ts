import "server-only";
import type { Database } from "@/lib/database.types";
import { redirect } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { serverDb } from "@/lib/supabase/server";

type Row = Database["public"]["Functions"]["my_stays"]["Returns"][number];

export type GuestStay = Omit<Row, "accommodation" | "extras" | "review"> & {
  status: Database["public"]["Enums"]["reservation_status"];
  accommodation: { id: number; slug: string; name_en: string; name_ar: string; cover_photo_url: string | null; max_guests: number };
  extras: { id: number; icon: string; name_en: string; name_ar: string; total: number }[];
  review: { rating: number; title: string | null; is_published: boolean; waiting: boolean; reply: string | null; created_at: string } | null;
};

/** The signed-in guest, their profile and their stays; or off to sign in. */
export async function requireGuest(locale: Locale, here: string) {
  const db = await serverDb();
  const { data } = await db.auth.getUser();
  if (!data.user) redirect({ href: `/sign-in?next=${encodeURIComponent(here)}`, locale });
  const [profile, stays] = await Promise.all([db.rpc("my_profile"), db.rpc("my_stays")]);
  return {
    user: data.user!,
    profile: profile.data?.[0] ?? null,
    stays: (stays.data ?? []) as unknown as GuestStay[],
  };
}
