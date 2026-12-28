// The rendered pages against the approved ones (commit 8f8b3d9), tag by tag. Anything not listed below is a change nobody approved.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { Collection, Design } from './api';
import { designPage, framesOf, homePage, shareCard, type Mode } from './render.ts';

const json = (f: string) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const C: Collection = json('./collection.json'), D: Record<string, Design> = json('./designs.json');
// The shop's rows as they were when the page was approved (e5047f7), before the pictures of 2026-12-27. The live server gives these until its galleries change.
const old = (f: string) => JSON.parse(execFileSync('git', ['show', `e5047f7:lib/batch01/${f}`], { encoding: 'utf8' }));
const C0: Collection = old('collection.json'), D0: Record<string, Design> = old('designs.json');
const HOME = readFileSync(new URL('./home.html', import.meta.url), 'utf8');
const closed: Mode = { open: false, api: 'https://pay.adrenl.com', v: 'x' }, open: Mode = { ...closed, open: true };
const approved = (f: string) => execFileSync('git', ['show', `8f8b3d9:public/batch01/${f}.html`], { encoding: 'utf8' });
const home = (c = C, m = closed) => homePage(HOME, c, (id) => D[id]?.description, m);
const tags = (s: string) => (s.replace(/<div class="product-share"[\s\S]*?<\/div>/g, '').replace(/<div class="product-title-row">(<h1>[\s\S]*?<\/h1>)<\/div>/g, '$1').replace(/<meta property="og:(?:url|site_name|locale|image:secure_url|image:type)"[^>]*>/g, '').replace(/content="https:\/\/adrenl.com\/edition-og\//g, 'content="/edition-og/').replace(/<svg class="inline-arrow inline-arrow-down"[\s\S]*?<\/svg>/g, '↘').replace(/<svg class="inline-arrow"[\s\S]*?<\/svg>/g, '↗').replace(/<div class="gallery-dots"[\s\S]*?<\/div>/g, '').replace(/\s+/g, ' ').match(/<[^>]*>|[^<]+/g) ?? []).map((t) => t.replace(/\s+>/, '>').replace(/&#39;/g, "'").trim()).filter(Boolean);

test('home page: the approved page', () => {
  const plain = (s: string) => tags(s.replace(/ data-tier="\w+"/g, '').replace(/connect-src '(none|self)'/, 'connect-src').replace(/(catalogue)(-\w+)?\.(js|css)(\?v=x)?/g, '$1.$3'));
  const approvedEditorial = (s: string) => s.replace('<svg class="scroll-cue" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 5l5 5 5-5"/><path d="M5 10l5 5 5-5"/></svg>', '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 1v15m-6-6 6 6 6-6"/></svg>').replace('<small>12 designs</small>', '<small>12 designs · Batch 01</small>').replace('mobile-summit-b01-tight-poster.jpg', 'mobile-clean-poster.jpg').replace('src="/img/revamp-preview/edition/desktop-summit-b01-18-poster.jpg" width="1280" height="712" alt="Three figures wearing black graphic tees on a mountain ridge at sunset."', 'src="/img/revamp-preview/edition/desktop-clean-poster.jpg" width="1280" height="720" alt="Three figures on a ridge at sunset, Molten’s fire print across the nearest black tee."').replace('BATCH 01 / 12 DESIGNS', 'Batch 01 · 12 designs').replace('>All <span class="b-only filter-number"', '>All designs <span class="b-only filter-number"').replace('>Collection pricing</span>', '>Pair or trio</span>').replace(/<section class="pair-feature bundle-editorial"[\s\S]*?<\/section>/, '<section id="pair"></section>');
  assert.deepEqual(plain(approvedEditorial(home(C0))), plain(approvedEditorial(approved('index'))));
});

test('product pages: the approved pages, plus the MRP on "Explore more designs"', () => {
  assert.equal(Object.keys(D).length, 12);
  for (const d of Object.values(D0)) {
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

const attr = (t: string, k: string) => t.match(new RegExp(` ${k}="([^"]*)"`))?.[1];
test('new pictures: the same page around them, only right-sized covers in it, and nothing held back', () => {
  const strip = (s: string) => s.replace(/<div class="bundle-editorial-photos"[\s\S]*?<\/div>/, '<div class="bundle-editorial-photos"></div>').replace(/<img class="(primary|secondary)[^>]*>/g, '<img>').replace(/ data-media="\w+"|data-card-image="\d+"|<span>\d+ \/ \d+<\/span>|loading="\w+"/g, '');
  assert.equal(strip(home()), strip(home(C0)));
  const covers = home().match(/<img class="primary[^>]*>/g)!; assert.equal(covers.length, 12);
  covers.forEach((t) => {
    assert.match(attr(t, 'srcset')!, /^\S+ 480w, \S+ (768|59\d)w$/); assert.ok(attr(t, 'sizes')); assert.equal(attr(t, 'loading'), 'lazy'); // the first row starts below the first screen, so it must not compete with the hero
    assert.ok(Number(attr(t, 'width')) && Number(attr(t, 'height'))); // the space is kept before the picture comes
  });
  for (const p of [home(), ...Object.values(D).map((d) => designPage(d, closed))]) assert.doesNotMatch(p, /\bheld\b|review.only|not verified|physical proof|contact-sheet|local-photo/i);
});

test('new pictures: a card opens at its cover\'s own place, and every design says concept', () => {
  for (const c of C.items) {
    const f = framesOf(D[c.id]), at = f[c.coverFrame!];
    assert.ok(at.srcset.includes(c.cover.url), c.id); assert.equal(c.frames, f.length); assert.match(home(), new RegExp(`data-product="${c.id}" data-card-image="${c.coverFrame}" data-media="${c.media}"`));
    for (const x of f) if (x.label !== 'Print crop · same image') assert.match(x.label, /concept/i, `${c.id}: ${x.label}`); // AIR's second view, worded as it is live
  }
});

test('product page: one full photo in the page, tiny files in the strip, the rest only named', () => {
  for (const d of Object.values(D)) {
    const now = designPage(d, closed), main = now.match(/<img id="main-photo"[^>]*>/)![0], strip = now.match(/data-photo="\d+"[^>]*><img [^>]*>/g)!;
    assert.match(attr(main, 'srcset')!, /1[012]\d\dw|59\dw|864w/); assert.equal(strip.length, d.frames.length);
    for (const t of strip) assert.match(t.slice(t.indexOf('<img')), /-240-/);
  }
});

test('pictures on another host: the page allows that host for pictures only', () => {
  const far = JSON.parse(JSON.stringify(C).replaceAll('/img/b01/', 'https://media.adrenl.com/b01/')) as Collection, d = JSON.parse(JSON.stringify(D.ridge).replaceAll('/img/b01/', 'https://media.adrenl.com/b01/')) as Design;
  for (const p of [home(far), designPage(d, closed)]) assert.match(p, /default-src 'self'; img-src 'self' https:\/\/media\.adrenl\.com; connect-src/);
  assert.doesNotMatch(home() + designPage(D.ridge, closed), /img-src/);
});

test('editorial bundle uses current approved card photos at responsive sizes', () => {
 const html = home(); assert.match(html,/Batch 01 · 12 designs/); assert.match(html,/All designs/);
 const pair = html.match(/<section class="pair-feature bundle-editorial"[\s\S]*?<\/section>/)![0];
 for (const id of ['villain-arc','gravity','ridge']) {
  const p = C.items.find(p=>p.id===id)!;
  assert.ok(pair.includes(p.cover.url)); assert.ok(pair.includes(p.cover.variants![0].url));
 }
 assert.match(pair,/₹2,499/); assert.match(pair,/₹1,899/); assert.match(pair,/Save ₹1,098/);
});

test('production share preview uses current card, price and MRP', () => {
 const d = D.gravity, c = C.items.find(p => p.id===d.id)!;
 const now = designPage(d, closed, c);
 const img = now.match(/property="og:image" content="([^"]+)"/)![1];
 assert.match(img,/https:\/\/adrenl.com\/b01\/share\/gravity\.jpg\?v=/);
 assert.match(now,/Price ₹1,349. MRP ₹1,599./);
 assert.match(now,/property="og:url" content="https:\/\/adrenl.com\/tees\/gravity"/);
 assert.match(now,/property="og:image:type" content="image\/jpeg"/);
 assert.ok(now.includes('property="og:image:secure_url" content="'+img+'"'));
 assert.match(home(),/property="og:image" content="https:\/\/adrenl.com\/edition-og\/batch01.jpg"/);
 const changed = designPage({...d,price:d.price+1},closed,c);
 assert.notEqual(changed.match(/property="og:image" content="([^"]+)"/)![1],img);
 assert.doesNotMatch(now,/"offers":/);
});

test('iPhone-safe vector arrows and one accessible dot per product frame', () => {
  assert.doesNotMatch(home(), /[↗↘]/);
  assert.match(home(), /<svg class="inline-arrow"/);
  for (const d of Object.values(D)) {
    const page = designPage(d, closed);
    assert.doesNotMatch(page, /↗/);
    const dots = [...page.matchAll(/<button type="button" data-photo-dot="(\d+)" aria-label="[^"]+" aria-pressed="(true|false)">/g)];
    assert.equal(dots.length, d.frames.length);
    assert.deepEqual(dots.map(m => Number(m[1])), d.frames.map((_, i) => i));
    assert.equal(dots.filter(m => m[2] === 'true').length, 1);
    assert.equal(dots[0][2], 'true');
  }
});

test('desktop and mobile use independent approved ping-pong heroes', () => {
  const markup = home();
  assert.match(markup, /desktop-summit-b01-18-poster\.jpg/);
  assert.match(markup, /mobile-summit-b01-tight-poster\.jpg/);
  assert.match(markup, /<video id="inline-motion" muted playsinline loop preload="none"/);
  const js = readFileSync('public/batch01/catalogue.js', 'utf8');
  assert.match(js, /portrait\.matches \? '\/img\/revamp-preview\/edition\/mobile-summit-b01-tight-loop\.mp4' : '\/img\/revamp-preview\/edition\/desktop-summit-b01-18-pingpong\.mp4'/);
});

test('all twelve product pages have a versioned share URL and retain canonical SEO URL', () => {
 for (const d of Object.values(D)) {
   const c = C.items.find(i => i.id === d.id)!;
   const html = designPage(d, closed, c);
   const url = new URL(html.match(/data-share-url="([^"]+)"/)![1]);
   assert.equal(url.origin, 'https://adrenl.com'); assert.equal(url.pathname, '/tees/'+d.id);
   assert.equal(url.searchParams.get('share'), new URL(shareCard(d,c).url).searchParams.get('v'));
   assert.match(html, new RegExp('rel="canonical" href="https://adrenl.com/tees/'+d.id+'"'));
 }
});
