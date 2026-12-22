import "server-only";
import { cache } from "react";
import type { Database } from "@/lib/database.types";
import { publicDb } from "@/lib/supabase/public";

type Tables = Database["public"]["Tables"];
type Functions = Database["public"]["Functions"];

export type Lodge = Tables["hotel_settings"]["Row"];
export type Category = Tables["accommodation_categories"]["Row"];
export type Amenity = Tables["amenities"]["Row"];
export type Extra = Tables["extras"]["Row"];
export type Season = Tables["seasons"]["Row"];
export type Photo = Pick<Tables["accommodation_photos"]["Row"], "id" | "url" | "alt_en" | "alt_ar" | "sort_order">;
export type Scores = Functions["review_scores"]["Returns"][number];
export type PublicReview = Functions["public_reviews"]["Returns"][number];

export type Accommodation = Omit<Tables["accommodations"]["Row"], "housekeeping" | "created_at" | "updated_at"> & {
  category: Category;
  photos: Photo[];
  amenities: Amenity[];
  scores: Scores | null;
};

function unwrap<T>(result: { data: T | null; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data as T;
}

export const getLodge = cache(async (): Promise<Lodge> =>
  unwrap(await publicDb.from("hotel_settings").select("*").single()),
);

/** Everything the site shows about the lodge's homes, in the lodge's own order. */
export const getCatalogue = cache(async () => {
  const [categories, rows, scores, extras, seasons] = await Promise.all([
    publicDb.from("accommodation_categories").select("*").order("sort_order"),
    publicDb
      .from("accommodations")
      .select(
        `id, slug, code, category_id, name_en, name_ar, summary_en, summary_ar, description_en, description_ar,
         max_guests, bedrooms, beds, bathrooms, size_sqm, view_en, view_ar, base_price, discount_percent,
         cover_photo_url, is_published, sort_order,
         photos:accommodation_photos(id, url, alt_en, alt_ar, sort_order),
         amenities:accommodation_amenities(amenity:amenities(*))`,
      )
      .eq("is_published", true)
      .order("sort_order"),
    publicDb.rpc("review_scores"),
    publicDb.from("extras").select("*").eq("is_active", true).order("sort_order"),
    publicDb.from("seasons").select("*").order("starts_on"),
  ]);

  const cats = unwrap(categories);
  const byCategory = new Map(cats.map((c) => [c.id, c]));
  const scoreBy = new Map(unwrap(scores).map((s) => [s.accommodation_id, s]));

  const accommodations: Accommodation[] = unwrap(rows).map(({ amenities, photos, ...a }) => ({
    ...a,
    category: byCategory.get(a.category_id)!,
    photos: [...photos].sort((x, y) => x.sort_order - y.sort_order),
    amenities: amenities.map((x) => x.amenity).filter((x): x is Amenity => !!x),
    scores: scoreBy.get(a.id) ?? null,
  }));

  return {
    categories: cats.filter((c) => accommodations.some((a) => a.category_id === c.id)),
    accommodations,
    extras: unwrap(extras),
    seasons: unwrap(seasons),
  };
});

export async function getAccommodation(slug: string) {
  const { accommodations } = await getCatalogue();
  return accommodations.find((a) => a.slug === slug) ?? null;
}

/** The lodge's score across every published review. */
export function lodgeScore(accommodations: Accommodation[]) {
  const list = accommodations.map((a) => a.scores).filter((s): s is Scores => !!s && s.reviews > 0);
  const reviews = list.reduce((n, s) => n + s.reviews, 0);
  const avg = (key: "rating" | "cleanliness" | "comfort" | "service" | "location" | "value") =>
    reviews ? list.reduce((n, s) => n + Number(s[key] ?? s.rating) * s.reviews, 0) / reviews : null;
  return {
    reviews,
    rating: avg("rating"),
    categories: {
      cleanliness: avg("cleanliness"),
      comfort: avg("comfort"),
      service: avg("service"),
      location: avg("location"),
      value: avg("value"),
    },
    stars: [5, 4, 3, 2, 1].map((n) => ({
      stars: n,
      count: list.reduce((sum, s) => sum + (s[(["one", "two", "three", "four", "five"] as const)[n - 1]] ?? 0), 0),
    })),
  };
}

export const getReviews = cache(async (accommodationId: number | null, limit = 12, offset = 0, minRating = 1) =>
  unwrap(
    await publicDb.rpc("public_reviews", {
      p_accommodation_id: accommodationId ?? undefined,
      p_limit: limit,
      p_offset: offset,
      p_min_rating: minRating,
    }),
  ),
);

/** A home's cover (i = 0) or its i-th photo, falling back to the first one. */
export const photoOf = (a?: Accommodation, i = 0) => (i === 0 ? a?.cover_photo_url : a?.photos[i]?.url) ?? a?.photos[0]?.url ?? "";

/** The nightly price before seasons and weekends: base less the home's own discount. */
export function basePrice(a: Pick<Accommodation, "base_price" | "discount_percent">) {
  return Number(a.base_price) * (1 - Number(a.discount_percent) / 100);
}
