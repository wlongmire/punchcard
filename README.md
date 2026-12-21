# Punchcard

A time tracker for juggling several part-time jobs. Astro site; the screens are static renders of the
design canvas (Plan, This week, Now, Trends, Phone). The editable design sources live in `project/`.

```bash
npm install
npm run dev      # http://localhost:4321, live reload
npm run build    # static site -> ./dist (what Vercel serves)
npm start        # build, then serve ./dist on 0.0.0.0:4321 (self-hosting)
```

Routes: `/` Plan, `/this-week`, `/now`, `/trends`, `/phone`.
Header and footer are shared: `src/components/Header.astro`, `src/components/Footer.astro`.
Screen markup is in `src/screens/`.
