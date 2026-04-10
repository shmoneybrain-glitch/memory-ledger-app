# Memory Ledger

A private archive of moments that return. Record the ache, the song, the face, the memory — each one marked, numbered, weighed, preserved.

This is the **public product version**, built on Next.js 16 + Supabase. It is **separate** from:

- `taz-tally-tracker` — private single-user tracker
- `memory-ledger` — original static single-page demo

## Tech Stack

- **Next.js 16** (App Router, TypeScript, Turbopack)
- **React 19**
- **Tailwind CSS v4**
- **Supabase**: Auth (email + password), Postgres database, Storage (media)
- **@supabase/ssr** for server-side auth with cookies

## Setup

### 1. Supabase project

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the SQL editor and run `supabase/schema.sql`.
3. In the Storage dashboard, create a bucket named `memory-media` (Public: **OFF**).
4. If the storage policies in `schema.sql` didn't apply (they target `storage.objects`), re-run them in the SQL editor after the bucket exists.
5. Under Authentication → URL Configuration, add `http://localhost:3000` and your production URL to allowed redirect URLs.

### 2. Environment

Copy `.env.local.example` to `.env.local`:

```bash
cp .env.local.example .env.local
```

Fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-public-key>
```

Both values live at **Project Settings → API** in Supabase.

### 3. Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll be redirected to `/login` — sign up with any email + password (Supabase will send a confirmation email if you have "Confirm email" enabled).

## Structure

```
app/
  layout.tsx              Root layout (dark warm palette)
  page.tsx                Landing — redirects to /ledger or /login
  globals.css             Tailwind v4 + theme tokens
  login/                  Sign in / sign up
  auth/
    callback/route.ts     OAuth / magic-link callback
    signout/route.ts      POST sign out
  (app)/
    layout.tsx            Authed layout with nav + sign out
    ledger/               Dashboard: tally count, stats, "Record a moment"
    timeline/             Searchable / filterable entry list
    observatory/          Analytics (total, week, avg, peak hour, triggers)
    vault/                Apothecary chamber — bottles by intensity
components/
  RecordModal.tsx         Create entry + optional media upload
  EntryCard.tsx           Timeline card
  VaultChamber.tsx        Vault visual
  Bottle.tsx              Single bottle, color/height by intensity
  IntensitySlider.tsx     Slider with live label
  NavTabs.tsx             Top nav
lib/
  supabase/
    client.ts             Browser Supabase client
    server.ts             Server Supabase client (cookies)
    proxy-helper.ts       Session refresh helper for proxy.ts
  types.ts                Entry type, Trigger enum
  intensity.ts            INTENSITY_LABELS, intensityColor, intensityHeight
proxy.ts                  Next 16 proxy (formerly middleware) — auth gate
supabase/
  schema.sql              DB schema + RLS + storage policies
  README.md               Supabase setup notes
```

## Deploy (Vercel)

1. Push this repo to GitHub.
2. Import into Vercel.
3. Add the two env vars (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
4. Deploy. Add the deployed URL to Supabase → Authentication → URL Configuration.

## Notes on Next.js 16

This project uses **Next.js 16**, which renamed `middleware.ts` → `proxy.ts` with a `proxy()` export. See `proxy.ts` at the project root. If you upgrade/downgrade Next, migrate accordingly.
