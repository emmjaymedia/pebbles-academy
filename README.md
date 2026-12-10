# Pebbles Academy

Tech skills in small, steady steps — made for learners across Africa.
This repo holds the live product: the public website and the learner web app (Next.js), the database (Postgres + Drizzle) and the shared design tokens. The mobile app (Expo) will join as `apps/mobile`.

## Quick start

Requirements: Node.js 22+ and pnpm 10 (`corepack enable`).

```sh
pnpm install
pnpm dev            # sets up the local database, then starts http://localhost:3000
```

No database install needed for local work: without `DATABASE_URL`, the app uses an embedded Postgres (PGlite) stored in `.data/pglite`, migrated and seeded automatically.

Demo accounts (password `pebbles123`):

| Account | Use |
|---|---|
| `amaka@example.com` | Learner, already onboarded |
| `tolu@pebbles.academy` | Instructor (instructor tools are the next milestone) |

Useful scripts:

| Command | What it does |
|---|---|
| `pnpm dev` | Migrate + seed if empty, then run the web app |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm typecheck` | TypeScript across all packages |
| `pnpm db:generate` | Create a SQL migration after editing `packages/db/src/schema.ts` |
| `pnpm db:migrate` | Apply migrations |
| `pnpm db:reset` | Wipe the local database and reseed (refuses in production) |

## Structure

```
apps/web            Next.js 16 (App Router, React 19, Tailwind 4)
  app/(site)        Public website — home, courses, course & cohort pages, pricing, parents & schools, teach, help
  app/(auth)        Sign-up / log-in (email + phone code), password reset, onboarding incl. guardian consent
  app/(app)         Learner web app — home, path, explore, my learning, cohorts, profile, settings, plans, checkout
  app/(play)        Full-screen lesson player and the no-account “try a question” flow
  app/actions       Server actions (auth, grading, progress, payments, leads, settings)
  components        Site blocks, app shell, lesson player, form fields
  lib               Auth sessions, catalogue queries, learning logic (paths, XP, streaks)
packages/db         Drizzle schema, migrations, seed content, DB client (Postgres or PGlite)
packages/tokens     Design tokens (Direction A) for web (CSS) and mobile (TS)
```

## How key things work

- **Auth** — cookie sessions stored hashed in `sessions`; passwords use scrypt. Phone sign-in sends a 6-digit code. Until an SMS provider is connected (`SMS_MODE=live`), the code is shown on screen in a clearly marked preview box.
- **Under-18s** — date of birth decides; learners under 18 enter a guardian’s phone or email and wait for approval (`guardian_consents`). In preview mode a button stands in for the guardian’s approval link.
- **Grading** — answers never reach the browser. Each answer is graded by a server action and stored in `attempts`; lesson accuracy and XP are computed from those records, not from the client.
- **Streaks** — activity is recorded per day in Lagos time; one missed day automatically uses a streak freeze.
- **Access** — testing mode (default): every bite-size lesson is open to everyone, with no sign-in and no Plus. Guests can finish lessons; signing up saves progress. Set `ACCESS_MODE=paid` to bring back sign-in and the paywall, where the first lessons of each course are free (`lessons.is_free`) and the rest need an active Academy Plus subscription.
- **Lessons** — a lesson can have a video, a Markdown reading and a Markdown practice task (`lessons.video_url`, `reading`, `practice`), shown before its interactive questions.
- **Admin** — `/admin` lets admins add, edit, reorder and remove courses, modules and lessons, upload lesson videos and write readings. Admins are users with role `admin` or an email listed in `ADMIN_EMAILS`. Videos upload from the browser straight to Vercel Blob (`BLOB_READ_WRITE_TOKEN`).
- **Payments** — checkout supports card, bank transfer and USSD. With `PAYMENTS_MODE` not set to `live`, it runs in **test mode** (no money moves; you can simulate success or a decline). Paystack/Flutterwave plug into `app/actions/payments.ts`.

## Environment

Copy `.env.example` to `.env`. For staging/production set `DATABASE_URL` (any Postgres 15+), `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL`, then run `pnpm db:migrate` before starting.

## Deploy (Vercel + Neon Postgres)

1. On [vercel.com/new](https://vercel.com/new), import `emmjaymedia/pebbles-academy` and set **Root Directory** to `apps/web`. Leave the build settings alone — `apps/web/vercel.json` handles install, migrations + seed, and the build.
2. In the project, open **Storage → Create Database → Neon (Postgres)**, choose a region near Frankfurt, and connect it to all environments. This adds `DATABASE_URL` automatically.
3. Add `NEXT_PUBLIC_SITE_URL` (your Vercel URL) under **Settings → Environment Variables**, then **Redeploy**.

Every deploy applies new migrations and seeds an empty database. Functions run in `fra1` (Frankfurt), the closest Vercel region to West Africa and the Gulf. Without `SMS_MODE=live` and `PAYMENTS_MODE=live`, the preview shows sign-in codes on screen and payments run in test mode.

## Status

Built: public website (W01–W08), sign-up/log-in/onboarding, learning path, lesson player (choose, order, concept steps, hints, theory, “Why?”, retry-at-end, report a problem), lesson completion with XP and streaks, explore/search, my learning, cohort seat holds, profile, settings, plans and checkout (test mode).

Also built: admin tools for courses, modules, lessons, videos and readings (`/admin`), and open access for bite-size courses while testing.

Next up: SMS + payment providers, sponsor codes, certificates, offline downloads, video lessons, instructor tools (I01–I09), admin tools (D01–D10), and the Expo mobile app.
