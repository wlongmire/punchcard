// One JSON document holds everything Punchcard saves. Storage is picked by environment:
//  - Upstash Redis / Vercel KV (KV_REST_API_URL + KV_REST_API_TOKEN, or UPSTASH_REDIS_REST_*)
//  - otherwise a local file, data/state.json (for running it yourself)
import fs from 'node:fs';
import path from 'node:path';

const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const keyOf = (space) => (space === 'test' ? 'punchcard:test' : space === 'meta' ? 'punchcard:meta' : 'punchcard:state');
const fileOf = (space) => path.join(process.cwd(), 'data', space === 'test' ? 'test.json' : space === 'meta' ? 'meta.json' : 'state.json');

export const backend = URL_ && TOKEN ? 'redis' : 'file';

async function redis(cmd) {
  const r = await fetch(URL_, { method: 'POST', headers: { Authorization: 'Bearer ' + TOKEN, 'Content-Type': 'application/json' }, body: JSON.stringify(cmd) });
  if (!r.ok) throw new Error('redis ' + r.status);
  return (await r.json()).result;
}

export async function load(space) {
  if (backend === 'redis') {
    const raw = await redis(['GET', keyOf(space)]);
    return raw ? JSON.parse(raw) : { rev: 0, data: {} };
  }
  try { return JSON.parse(fs.readFileSync(fileOf(space), 'utf8')); } catch (e) { return { rev: 0, data: {} }; }
}

export async function save(data, space) {
  const cur = await load(space);
  const next = { rev: (cur.rev || 0) + 1, data };
  if (backend === 'redis') await redis(['SET', keyOf(space), JSON.stringify(next)]);
  else { fs.mkdirSync(path.dirname(fileOf(space)), { recursive: true }); fs.writeFileSync(fileOf(space), JSON.stringify(next)); }
  return next;
}
