/** Where the site lives, for absolute links in metadata, the sitemap and auth emails. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://the-wild-oasis-site-iota.vercel.app").replace(/\/$/, "");

/** The staff console (the admin app). */
export const ADMIN_URL = "https://the-wild-oasis-seven-lilac.vercel.app";

/**
 * A demo guest account, filled in on the sign-in form so visitors can look
 * around the guest area. Null until such an account exists.
 */
export const DEMO_GUEST: { email: string; password: string } | null = null;
