// The rendered pages against the approved ones (commit 8f8b3d9), tag by tag. Anything not listed below is a change nobody approved.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Collection, Design } from './api';
import { designPage, homePage, type Mode } from './render.ts';

const json = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const C: Collection = json('./collection.json'), D: Record<string, Design> = json('./designs.json');
const HOME = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const closed: Mode = { open: false, api: 'https://pay.adrenl.com', v: 'x' }, open: Mode = { ...closed, open: true };
const approved = (f: string) => execFileSync('git', ['show', `8f8b3d9:public/batch01/${f}.html`], { encoding: 'utf8' });
const home = (c = C, m = closed) => homePage(HOME, c, (id) => D[id]?.description, m);
const tags = (s: string) => (s.replace(/\s+/g, ' ').match(/<[^>]*>|[^<]+/g) ?? []).map((t) => t.replace(/\s+>/, '>').replace(/&#39;/g, "'").trim()).filter(Boolean);

test('home page: the approved page', () => {
  const plain = (s: string) => tags(s.replace(/ data-tier="\w+"/g, '').replace(/connect-src '(none|self)'/, 'connect-src').replace(/(catalogue)(-\w+)?\.(js|css)(\?v=x)?/g, '$1.$3'));
  assert.deepEqual(plain(home()), plain(approved('index')));
});

test('product pages: the approved pages, plus the MRP on "Explore more designs"', () => {
  assert.equal(Object.keys(D).length, 12);
  for (const d of Object.values(D)) {
    const now = designPage(d, closed), cards = [...now.matchAll(/<span class="related-prices"><b>(₹[\d,]+)<\/b><s>MRP (₹[\d,]+)<\/s><\/span>/g)];
    assert.equal(cards.length, d.related.length, d.id);
    d.related.forEach((r, i) => assert.deepEqual(cards[i].slice(1), [r.price, r.mrp].map((n) => '₹' + n.toLocaleString('en-IN')), `${d.id} -> ${r.id}`));
    assert.deepEqual(tags(now.replace(/<span class="related-prices"><b>(.*?)<\/b><s>.*?<\/s><\/span>/g, '<span>$1</span>').replaceAll('?v=x', '')), tags(approved(d.id)), d.id);
  }
});

test('stock: a number only when the backend confirms one', () => {
  const at = (remaining: number | null) => home({ ...C, availability: { 'batch-01': { scope: 'batch', cap: 500, remaining, status: remaining === null ? 'unknown' : remaining ? 'in_stock' : 'sold_out' } } });
  assert.match(at(null), /Only 500 numbered pieces/); assert.doesNotMatch(at(null), / left[.<]|illustrat/i);
  assert.match(at(137), /<strong>137<\/strong><span>of 500 left/); assert.match(at(137), /137 are left\./);
  assert.match(at(0), /The run is sold out\./); assert.doesNotMatch(at(0) + at(137), / style=/); // the page's own policy blocks inline styles
});

test('closed: no bag and nothing to buy with. Open: both, and text from the backend is escaped', () => {
  for (const p of [home(), designPage(D.ridge, closed)]) assert.doesNotMatch(p, /bag\.js|product-add|bag-dialog|data-bag/);
  assert.match(home(C, open), /bag\.js/); assert.match(designPage(D.ridge, open), /id="product-add"/);
  const bad = designPage({ ...D.ridge, name: '<img src=x onerror=1>', description: '</script><script>1' }, open);
  assert.doesNotMatch(bad, /<img src=x|<\/script><script>1/);
});

test('hover pictures wait for a hover', () => {
  const later = home().match(/<img class="secondary[^>]*>/g) ?? [];
  assert.ok(later.length); for (const t of later) assert.doesNotMatch(t, / src=/);
});
