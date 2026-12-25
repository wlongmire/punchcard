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
