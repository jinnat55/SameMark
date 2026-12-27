// Sessions live in Upstash Redis when its env variables exist (needed on serverless hosts);
// otherwise in memory, which is only reliable on a single long-running server.
import { randomInt, randomBytes, createHash } from 'node:crypto';
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const mem = globalThis.__sm || (globalThis.__sm = new Map());
export const shared = Boolean(url && token) || !process.env.VERCEL;
const TTL = 14 * 86400;
const hide = (code, id) => createHash('sha256').update(`${code}:${id}`).digest('hex').slice(0, 16);

async function redis(...cmd) {
  const r = await fetch(url, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(cmd), cache: 'no-store' });
  if (!r.ok) throw new Error('storage');
  return (await r.json()).result;
}
// A session is a Redis hash, so two markers submitting at once cannot overwrite each other.
export async function write(code, field, value) {
  if (url && token) { await redis('HSET', `sm:${code}`, field, JSON.stringify(value)); await redis('EXPIRE', `sm:${code}`, TTL); }
  else { const h = mem.get(code) || {}; h[field] = value; mem.set(code, h); }
}
export async function read(code) {
  let h;
  if (url && token) {
    const flat = await redis('HGETALL', `sm:${code}`);
    h = {};
    for (let i = 0; i < (flat || []).length; i += 2) h[flat[i]] = JSON.parse(flat[i + 1]);
  } else h = mem.get(code);
  if (!h?.lead) return null;
  const pick = (p) => Object.entries(h).filter(([k]) => k.startsWith(p)).map(([, v]) => v);
  return { lead: h.lead, session: h.session, next: h.next || null, asks: h.asks || 0, marks: pick('m1:'), marks2: pick('m2:'), has: (round, id) => `m${round}:${hide(code, id)}` in h };
}
export const saveMark = (code, round, id, mark) => write(code, `m${round}:${hide(code, id)}`, mark);
export async function create(session) {
  const abc = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code;
  do code = Array.from({ length: 6 }, () => abc[randomInt(abc.length)]).join(''); while (await read(code));
  const lead = randomBytes(18).toString('hex');
  await write(code, 'session', session);
  await write(code, 'lead', lead);
  return { code, lead };
}
