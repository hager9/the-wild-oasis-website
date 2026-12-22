# The Wild Oasis · guest website

The public website of **The Wild Oasis**, an imaginary mudbrick eco-lodge in Siwa Oasis, Egypt. Guests browse the homes, check live availability and prices, book a stay, and manage their bookings. It shares its Supabase database with the [lodge's admin console](https://github.com/hager9/the-wild-oasis), so a booking made here shows up there straight away.

**Live demo:** https://the-wild-oasis-site-iota.vercel.app

## What's inside

- **Home**: hero search, the lodge's story, collections, guest favourites, experiences and reviews.
- **Stays**: every home, filtered by collection and sorted by price, rating or size. Add dates to see which homes are free and the full price for the stay.
- **Home pages**: photo gallery with a full-screen viewer, amenities, house rules, reviews with sub-scores, and similar homes. The booking panel shows a calendar with each night's price and the nights already taken.
- **Booking**: four steps: dates and guests, extras, your details, confirm. The price comes from the database's own `quote_stay`, the same figure staff see. Nothing is paid online; bookings arrive as *pending* for the lodge to confirm.
- **Guest area**: upcoming, past and cancelled stays. Change the party or requests, cancel within the free window, review a finished stay, edit your details.
- **Experiences**, **Siwa** (the oasis, the lodge, seasons, getting here, FAQ, contact) and **Reviews** (filters and paging).
- **English and Arabic**, with full right-to-left layout. Light and dark themes.

## Stack

Next.js 16 (App Router, Turbopack) · TypeScript · Tailwind CSS 4 · shadcn/ui (Radix) · next-intl · Supabase (`@supabase/ssr`) · Motion · react-day-picker · date-fns

## How it talks to the database

The site uses only the public **anon** key. Row-level security does the guarding: anonymous visitors can read the published catalogue, and everything else goes through database functions.

| Function | Who | What |
| --- | --- | --- |
| `stay_search`, `stay_calendar`, `quote_stay` | everyone | availability, nightly prices, price of a stay |
| `public_reviews`, `review_scores` | everyone | published reviews (first name and initial only) and score averages |
| `my_profile`, `save_my_profile` | signed-in guest | the guest's own details |
| `book_stay` | signed-in guest | a pending website booking; double bookings are refused by the database |
| `my_stays`, `update_my_stay`, `cancel_my_stay`, `submit_review` | signed-in guest | the guest's own bookings only |

The migration that adds these lives in the admin repository (`supabase/migrations/20261222270000_v2_website.sql`).

## Running it

Requires Node 22.12 or later.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run typecheck
npm run lint
```

### Environment

Nothing is required: the project's public Supabase URL and anon key are built in. To point the site at another project or domain, set:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon (public) key |
| `NEXT_PUBLIC_SITE_URL` | the site's own address, for links, the sitemap and social previews |

## Layout

```
src/
  app/[locale]/        pages (home, stays, book, account, experiences, siwa, reviews, sign-in/up)
  app/auth/callback/   email confirmation links
  components/site/     the site's own components
  components/ui/       shadcn/ui primitives
  i18n/                locales, routing and navigation
  lib/                 database access, formatting, search parameters
  messages/            English and Arabic text
  proxy.ts             locale routing and session refresh
```

Photos are from Unsplash.
