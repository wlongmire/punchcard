// One JSON document holds everything Punchcard saves. Storage is picked by environment:
//  - Upstash Redis / Vercel KV (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_*)
//  - otherwise a local file, data/state.json (for running it yourself)
import fs from 'node:fs';
import path from 'node:path';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'punchcard:state';
const FILE = path.join(process.cwd(), 'data', 'state.json');

export const backend = URL_ && TOKEN ? 'redis' : 'file';

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

export async function load() {
  if (backend === 'redis') {
    const raw = await redis(['GET', KEY]);
    return raw ? JSON.parse(raw) : { rev: 0, data: {} };
  }
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch (e) { return { rev: 0, data: {} }; }
}

export async function save(data) {
  const cur = await load();
  const next = { rev: (cur.rev || 0) + 1, data };
  if (backend === 'redis') await redis(['SET', KEY, JSON.stringify(next)]);
  else { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(next)); }
  return next;
}
