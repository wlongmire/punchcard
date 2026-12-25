import type { APIRoute } from 'astro';
import { load, save, backend } from '../../lib/store.js';

export const prerender = false;
const H = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' };

export const GET: APIRoute = async ({ url }) => {
  try {
    const sp = url.searchParams.get('space'), space = sp === 'test' ? 'test' : sp === 'meta' ? 'meta' : 'live';
    const cur = await load(space);
    // ?rev=N lets a polling client skip the payload when nothing changed
    if (url.searchParams.get('rev') === String(cur.rev)) return new Response(JSON.stringify({ rev: cur.rev, same: true, backend }), { headers: H });
    return new Response(JSON.stringify({ ...cur, backend }), { headers: H });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'storage unavailable' }), { status: 503, headers: H });
  }
};

export const PUT: APIRoute = async ({ request, url }) => {
  try {
    const sp = url.searchParams.get('space'), space = sp === 'test' ? 'test' : sp === 'meta' ? 'meta' : 'live';
    const body = await request.json();
    if (!body || typeof body.data !== 'object' || body.data === null) return new Response('{"error":"bad body"}', { status: 400, headers: H });
    const text = JSON.stringify(body.data);
    if (text.length > 900_000) return new Response('{"error":"too large"}', { status: 413, headers: H });
    const next = await save(body.data, space);
    return new Response(JSON.stringify({ rev: next.rev }), { headers: H });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'storage unavailable' }), { status: 503, headers: H });
  }
};
