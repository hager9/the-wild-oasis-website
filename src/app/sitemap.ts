import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getCatalogue } from "@/lib/catalogue";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { accommodations } = await getCatalogue();
  const paths = ["", "/stays", "/experiences", "/siwa", "/reviews", ...accommodations.map((a) => `/stays/${a.slug}`)];
  return paths.map((path) => ({
    url: `${SITE_URL}/en${path}`,
    changeFrequency: path.startsWith("/stays/") ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/stays") ? 0.8 : 0.6,
    alternates: { languages: Object.fromEntries(routing.locales.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
  }));
}
