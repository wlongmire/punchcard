import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Pages are prerendered; only /api/state runs on the server (Vercel function).
export default defineConfig({ adapter: vercel(), server: { host: true, port: 4321 } });
