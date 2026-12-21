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
