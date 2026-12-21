import { defineConfig } from 'astro/config';

// Static output: `npm run build` writes ./dist, which Vercel (or any static host) can serve.
export default defineConfig({ server: { host: true, port: 4321 } });
