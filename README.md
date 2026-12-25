# Punchcard

A time tracker for juggling several part-time jobs. Astro site. The five screens (Plan, This week, Now,
Trends, Phone) are the design canvas's `.dc.html` components in `project/`, run by a small runtime in
`src/lib/dc.js`: the server renders the first paint, the browser then makes it interactive.

```bash
npm install
npm run dev      # http://localhost:4321, live reload
npm run build    # static site -> ./dist (what Vercel serves)
npm start        # build, then serve ./dist on 0.0.0.0:4321 (self-hosting)
```

Routes: `/` Plan, `/this-week`, `/now`, `/trends`, `/phone`.
Each screen's header, footer and logic live in its `project/*.dc.html` file. Edit those, then rebuild.
Data is sample data and resets on reload (a few preferences are kept in localStorage).

## Setup checklist (graduated unlock)

Settings (the gear) holds a manual checklist, stored in `localStorage` under `punchcard.setup`:

1. Create jobs → 2. Plan blocks → 3. Add standing meetings → 4. Add specific dates — finishing all four unlocks **This week** and **Now** (and the phone view).
5. Go through one week — unlocks **Trends**.

Steps must be checked in order; unchecking a step unchecks the later ones. Locked tabs show a lock in the header, and a locked screen shows the checklist instead of its content. The logic is the `setupVals()` method added to each screen in `project/*.dc.html` (search `SETUP-GATE`).

## Shared data (phone + desktop)

Settings, the setup checklist and each screen's edits are saved on the server at `/api/state` and polled every few seconds, so the phone and desktop stay in step (last save wins).

- **Local:** `npm start` (dev server) saves to `data/state.json` (git-ignored).
- **Vercel:** add an Upstash Redis database from the Vercel Marketplace (Storage tab → connect to this project). It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN`; redeploy and the API uses it automatically.
- Anyone with the site address can read and change the data (no login yet).

## Install as an app (iPhone)

Open the site in Safari → Share → **Add to Home Screen**. It then opens full-screen with the Punchcard icon (`public/manifest.webmanifest`, icons in `public/`, meta tags in `src/layouts/Screen.astro`). It needs a connection; data syncs through `/api/state`.

## Sammy's data vs test data

Settings → **Data** switches this device between Sammy's saved data and a separate test copy (stored under `?space=test`, so test edits never touch hers). Sammy's data starts empty (no blocks, logged time, meetings or dates; the five job definitions stay). Test data keeps the full sample week. Test mode shows a TEST DATA badge in the header and has a **Reset test data** button. On Sammy's data, **Wipe Sammy's data…** (with a confirmation) clears everything saved for her.

## Jobs

Jobs are saved data (name, colour, weekly hours), made on the Plan screen under Jobs → Add job. Every screen reads the same list, and it syncs like the rest. Sammy's data starts with no jobs; Test data starts with the five sample jobs. Task types (the Float-style dropdown) exist only on the sample Freelance job for now.
