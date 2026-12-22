/**
 * The lodge's photos live on Unsplash's image CDN, which resizes on request,
 * so the site asks it for the width each screen needs instead of routing every
 * photo through a second optimiser. Anything else is served as it is.
 */
export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (!src.includes("images.unsplash.com")) return src;
  const url = new URL(src);
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  return url.toString();
}
