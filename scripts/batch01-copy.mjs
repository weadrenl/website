// Copies the approved Batch 01 catalogue out of a shop backend into lib/batch01, for when the backend does not answer.
//   node scripts/batch01-copy.mjs http://127.0.0.1:8190      Run it after a price, name, picture or design changes.
// The stock is always written as unknown: a copied count would be a lie an hour later.
import fs from 'node:fs';
const api = process.argv[2];
if (!api) { console.error('node scripts/batch01-copy.mjs <backend url>'); process.exit(2); }
const get = async (p) => { const r = await fetch(api + p); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
const unknown = (s) => ({ ...s, remaining: null, status: 'unknown' });
const c = await get('/batches/batch-01/products?limit=12');
if (c.nextCursor) throw new Error('more than 12 designs: teach this script to turn pages');
c.availability = Object.fromEntries(Object.entries(c.availability).map(([k, s]) => [k, unknown(s)]));
const d = {};
for (const p of c.items) { d[p.id] = await get(`/products/${p.id}`); d[p.id].availability = unknown(d[p.id].availability); }
const put = (f, o) => fs.writeFileSync(new URL(`../lib/batch01/${f}`, import.meta.url), JSON.stringify(o, null, 1) + '\n');
put('collection.json', c); put('designs.json', d);
console.log(`copied ${c.items.length} designs`);
