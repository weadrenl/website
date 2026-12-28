import type { Card, Collection, Design, Stock, Variant, View } from './api';

/**
 * The Batch 01 pages as HTML. The markup is the approved design of 2026-12-26 (commit 8f8b3d9), character for character; the facts
 * in it come from the shop backend. `npm test` compares the two. `open` is the store switch (lib/store.ts).
 */
/** `v` goes on the addresses of our scripts and styles, so a browser never runs last week's file on today's page. */
export type Mode = { open: boolean; api: string; v: string };

const esc = (s: unknown) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const money = (n: number) => '₹' + n.toLocaleString('en-IN');
const ld = (o: unknown) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const viewClass = (v?: View) => (v === 'flat' ? 'is-flat' : v === 'detail' ? 'is-artfocus' : '');
const mrpTag = (p: { price: number; mrp: number }) => (p.mrp > p.price ? `<span class="mrp">MRP <s class="mrp-cut">${money(p.mrp)}</s></span>` : '');
const connect = (m: Mode) => (m.open ? `'self' ${m.api}` : `'self'`);
/** How wide a picture is on the page, for the browser to pick a file. A `detail` view is shown enlarged, so it needs more pixels. */
const SIZES = { card: '(min-width:1120px) 24vw, (min-width:901px) 32vw, 46vw', cardZoom: '(min-width:1120px) 39vw, (min-width:901px) 52vw, 75vw', product: '(min-width:900px) 52vw, calc(100vw - 30px)', productZoom: '(min-width:900px) 72vw, 145vw', related: '(min-width:761px) 23vw, 46vw' };
const set = (v?: Variant[]) => (v ?? []).filter((x) => x.width >= 480).map((x) => `${x.url} ${x.width}w`).join(', ');
/** src, or data-src for a picture that waits. Without other widths it is the plain address, as before. */
const from = (p: { url: string; variants?: Variant[] }, sizes: string, pre = '') => `${pre}src="${esc(p.url)}"${p.variants?.length ? ` ${pre}srcset="${esc(set(p.variants))}" sizes="${sizes}"` : ''}`;
const box = (p: { width?: number; height?: number }, w: number, h: number) => `width="${p.width ?? w}" height="${p.height ?? h}"`;
/** Other hosts the pictures come from: none today, all are on this site. The page's own policy has to name them. */
const media = (urls: string[]) => { const h = [...new Set(urls.filter((u) => /^https:\/\//.test(u)).map((u) => new URL(u).origin))]; return h.length ? ` img-src 'self' ${h.join(' ')};` : ''; };
const BAG_ICON = '<path d="M5 8h14l1 14H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/>';

function card(p: Card) {
  const start = p.coverFrame ?? 0, sizes = (v: View) => (v === 'detail' ? SIZES.cardZoom : SIZES.card);
  return `<article class="product-card${p.tier === 'Signature' ? ' featured' : ''}" data-id="${esc(p.id)}" data-tier="${p.tier}">
    <div class="media-shell">
     <a href="/tees/${esc(p.id)}" class="product-media" data-product="${esc(p.id)}" data-card-image="${start}"${p.media ? ` data-media="${esc(p.media)}"` : ''} aria-label="View ${esc(p.name)}, ${p.tier}, ${money(p.price)}" >
       <img class="primary ${viewClass(p.cover.view)} " ${from(p.cover, sizes(p.cover.view))} data-src="${esc(p.cover.url)}" ${box(p.cover, 800, 1000)} alt="${esc(p.cover.alt)}" loading="lazy" decoding="async">

       ${p.hover ? `<img class="secondary ${viewClass(p.hover.view)}" ${from(p.hover, sizes(p.hover.view), 'data-')} alt="" decoding="async">` : ''}
     </a>
     ${p.frames > 1 ? `<button class="card-next" type="button" data-card-next="${esc(p.id)}" aria-label="Next image of ${esc(p.name)}"><span>${start + 1} / ${p.frames}</span> ›</button>` : ''}
    </div>
    <a href="/tees/${esc(p.id)}" class="card-meta" tabindex="-1" data-product="${esc(p.id)}" >
     <span><span class="product-name">${esc(p.name)}</span><span class="product-tier">${p.tier}</span></span>
     <span class="price-stack"><span class="current-price">${money(p.price)}</span>${mrpTag(p)}</span>
    </a>
   </article>`;
}

/** The edition in the launch bar: how many are left once the backend knows, else the size of the run as approved. Never an example count. */
function stockParts({ cap, remaining: n }: Stock) {
  const [label, before, big, after] = n === null ? [`Only ${cap} numbered pieces`, 'Only', cap, 'numbered pieces'] : n ? [`${n} of ${cap} left`, 'Only', n, `of ${cap} left`] : [`All ${cap} pieces sold`, 'All', cap, 'pieces sold'];
  return {
    edition: `<button type="button" data-edition class="launch-edition" aria-label="${label}. View the edition tag"><span>${before}</span><strong>${big}</strong><span>${after} <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button>`,
    faqStock: n === null ? '' : n ? ` ${n} ${n === 1 ? 'is' : 'are'} left.` : ' The run is sold out.',
  };
}

const BAG_DIALOG = `<dialog id="bag-dialog" class="bag-dialog" aria-labelledby="bag-title">
 <div class="drawer">
  <header class="drawer-top"><h2 id="bag-title">Your bag <span id="drawer-count"></span></h2><button type="button" class="icon-button close-button" data-bag-close aria-label="Close bag"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg></button></header>
  <div class="bag-content" id="bag-content" role="list" aria-label="Bag items"></div>
  <div class="bag-suggestion" id="bag-suggestion"></div>
  <p class="sr-only" role="status" id="bag-status"></p>
  <div class="bag-summary" id="bag-summary"></div>
 </div>
</dialog>
`;

export function homePage(template: string, c: Collection, words: (id: string) => string | undefined, m: Mode): string {
  const of = (id: string) => c.items.find((p) => p.id === id), stock = Object.values(c.availability)[0];
  const three = ['villain-arc', 'gravity', 'ridge'].map(of).filter((p): p is Card => Boolean(p)), apart = three.reduce((s, p) => s + p.price, 0);
  // Bundle quantities may include repeated designs. Maximum savings use the highest current standalone offer price.
  const highest = Math.max(...c.items.map(p => p.price));
  const pairSaving = Math.max(0, 2 * highest - c.pricing.anyTwo), maxTrioSaving = Math.max(0, 3 * highest - c.pricing.anyThree), trioSaving = Math.max(0, apart - c.pricing.anyThree);
  const tier = (t: Card['tier']) => c.items.filter((p) => p.tier === t);
  const range = (t: Card['tier']) => { const ps = tier(t).map((p) => p.price), a = Math.min(...ps), b = Math.max(...ps); return `${t} ${a === b ? money(a) : `${money(a)}–${money(b)}`}`; };
  const parts: Record<string, string> = {
    ...stockParts(stock),
    v: m.v, connect: connect(m), from: money(Math.min(...c.items.map((p) => p.price))),
    schema: ld({ '@context': 'https://schema.org', '@type': 'ItemList', name: 'ADRENL Batch 01', numberOfItems: c.items.length, itemListElement: c.items.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, description: words(p.id), url: `/tees/${p.id}` })) }),
    cards: c.items.map(card).join('\n'), media: media(c.items.flatMap((p) => [p.cover.url, p.hover?.url ?? ''])),
    mast: m.open ? `\n    <button type="button" class="bag-trigger" data-bag aria-label="Open shopping bag">\n      <svg viewBox="0 0 24 24" aria-hidden="true">${BAG_ICON}</svg><span class="bag-label">Bag</span><span class="bag-count" aria-live="polite">0</span>\n    </button>\n  ` : '<a class="under" href="#collection">Collection <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a>',
    nAll: String(c.items.length), nSignature: String(tier('Signature').length), nCore: String(tier('Core').length), nCollectible: String(tier('Collectible').length),
    two: money(c.pricing.anyTwo), three: money(c.pricing.anyThree), apart: money(apart), saved: money(trioSaving), pairSavingsLabel: pairSaving ? 'Save up to ' + money(pairSaving) : 'Lower total applies', maxTrioSavingsLabel: maxTrioSaving ? 'Save up to ' + money(maxTrioSaving) : 'Lower total applies', trioSavingsLabel: trioSaving ? 'Save ' + money(trioSaving) : 'Lower total applies',
    ranges: `${range('Core')}, ${range('Signature')} and ${range('Collectible')}`,
    pairNote: m.open ? 'You always pay the lower of the individual and bundle totals.' : 'Lower individual or bundle total applies when ordering opens.',
    faqOrder: m.open ? 'Yes. Pick a size, add the tee to your bag and check out with your mobile number.' : 'Explore Batch 01 now. Online ordering is not open yet.',
    bagScript: m.open ? `<script src="/batch01/bag.js?v=${m.v}" data-api="${esc(m.api)}" defer></script>` : '', bagDialog: m.open ? BAG_DIALOG : '',
  };
  return template.replace(/\{\{([\w:-]+)\}\}/g, (_, k: string) => {
    const p = k.startsWith('bundleImage:') ? of(k.slice(12)) : undefined;
    const v = k.startsWith('price:') ? of(k.slice(6)) && money(of(k.slice(6))!.price) : k.startsWith('bundleImage:') ? p && `${from(p.cover, '(min-width:761px) 19vw, 30vw')} ${box(p.cover, 600, 800)} alt="${esc(p.cover.alt)}"` : parts[k];
    if (v === undefined) throw new Error(`home.html: nothing for ${k}`); // a build error, or the last good page stays up
    return v;
  });
}

/** The gallery of one design: each frame with its picture. Frames can show the same picture another way. */
export const framesOf = (d: Design) => d.frames.map((f) => { const i = d.images[f.image]; return { src: i.url, srcset: set(i.variants), alt: `${d.name}: ${f.label}`, label: f.label, view: f.view }; });
const related = (p: Card) => `<a href="/tees/${esc(p.id)}"><img ${from(p.cover, SIZES.related)} alt="${esc(p.name)} worn concept" ${box(p.cover, 400, 500)} loading="lazy"><span>${esc(p.name)}</span><span class="related-prices"><b>${money(p.price)}</b>${p.mrp > p.price ? `<s>MRP ${money(p.mrp)}</s>` : ''}</span></a>`;

const FOOTER = `<footer class="edition-shared-footer"><div class="edition-footer-inner">
  <div class="ef-brand"><a href="/" aria-label="ADRENL home"><img src="/logo.svg" width="44" height="44" alt=""><span>ADRENL</span></a><p>For Rare.</p></div>
  <nav aria-label="Shop"><h2>Shop</h2><a href="/#collection">All 12 designs</a><a href="/#edition-story-title">Numbered edition</a><a href="/#pair">Collection sets</a></nav>
  <nav aria-label="Help"><h2>Help</h2><a href="/shipping">Shipping</a><a href="/refunds">Refunds &amp; exchanges</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a></nav>
  <nav aria-label="Contact"><h2>Contact</h2><a href="https://wa.me/916000095353?text=Hi%20ADRENL%2C%20I%20have%20a%20question." target="_blank" rel="noopener noreferrer">WhatsApp us <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a><a href="tel:+916000095353">Call +91 600-009-5353</a></nav>
  <div class="ef-bottom"><span>© 2027 ADRENL LLP</span></div>
</div></footer>`;

export function designPage(d: Design, m: Mode, card?: Card): string {
  const title = esc(`${d.name} | ADRENL Batch 01`), about = esc(`${d.name}: ${d.tier} oversized graphic tee in ${d.fabric}. ${d.description} Price ${money(d.price)}.${card && d.mrp>d.price ? ` MRP ${money(d.mrp)}.` : ""}`), og = card ? esc(shareCard(d,card).url) : `https://adrenl.com/edition-og/${esc(d.id)}.jpg`;
  const frames = framesOf(d), a = frames[0], first = d.images[d.frames[0].image];
  const shareVersion = new URL(shareCard(d,card).url).searchParams.get('v')!;
  const shareUrl = SITE + '/tees/' + encodeURIComponent(d.id) + '?share=' + encodeURIComponent(shareVersion);
  const shareControl = `<div class="product-share"><button type="button" id="product-share" data-share-url="${esc(shareUrl)}" aria-label="Share ${esc(d.name)}"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M18.2 2.8a3.5 3.5 0 0 0-3.3 4.65l-6.2 3.12a3.5 3.5 0 1 0 .02 2.88l6.23 3.16a3.5 3.5 0 1 0 1.18-2.02L9.94 11.5l6.17-3.08a3.5 3.5 0 1 0 2.09-5.62Z"/></svg><span>Share</span></button><span id="share-status" class="share-status" role="status" aria-live="polite"></span><input id="share-copy-fallback" aria-label="Product link to copy" value="${esc(shareUrl)}" readonly hidden></div>`;

  const schema = ld({ '@context': 'https://schema.org', '@type': 'Product', name: `ADRENL ${d.name}`, description: `${d.description} Oversized graphic tee in ${d.fabric}. Design concept.`, image: d.images.map((i) => i.url), brand: { '@type': 'Brand', name: 'ADRENL' }, material: 'Cotton French terry', category: 'Graphic T-shirts', ...(m.open ? { offers: { '@type': 'Offer', price: d.price, priceCurrency: d.currency, url: 'https://adrenl.com/tees/' + d.id, ...(d.availability.status === 'sold_out' ? {availability:'https://schema.org/OutOfStock'} : d.availability.status === 'in_stock' ? {availability:'https://schema.org/PreOrder'} : {}) } } : {}) });
  const bag = m.open ? `<a class="header-bag" href="/?bag=1#collection" aria-label="Open shopping bag"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19">${BAG_ICON}</svg> Bag <span id="header-bag-count">0</span></a>` : '<a class="header-bag" href="/#collection">Collection <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a>';
  const buy = m.open ? '<button class="cta" id="product-add" type="button" disabled>Choose a size</button><p id="product-bag-status" role="status"></p><a class="view-bag" href="/?bag=1#collection">View your bag <span id="product-bag-count">0</span> →</a>' : '<p class="notice">Online ordering is not open yet.</p>';
  return `<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="index,follow"><meta http-equiv="Content-Security-Policy" content="default-src 'self';${media(d.images.map((i) => i.url))} connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'"><title>${title}</title><meta name="description" content="${about}"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:url" content="https://adrenl.com/tees/${esc(d.id)}"><meta property="og:site_name" content="ADRENL"><meta property="og:locale" content="en_IN"><meta property="og:image" content="${og}"><meta property="og:image:secure_url" content="${og}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(d.name)}: ADRENL Batch 01"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${title}"><meta name="twitter:description" content="${about}"><meta name="twitter:image" content="${og}"><meta property="og:type" content="website"><link rel="canonical" href="https://adrenl.com/tees/${esc(d.id)}"><link rel="stylesheet" href="/edition-product.css?v=${m.v}"><link rel="stylesheet" href="/edition-footer.css">${schema}</head><body><header><a href="/#collection">← Batch 01</a><a class="brand" href="/"><img src="/logo.svg" width="25" height="25" alt="">ADRENL</a>${bag}</header><main><article data-product-id="${esc(d.id)}" data-product-price="${d.price}"><div class="gallery"><div class="product-stage"><img id="main-photo" class="primary-photo" data-mode="${a.view}" ${from(first, SIZES.product)} alt="${esc(a.alt)}" ${box(first, 800, 1000)} fetchpriority="high"><button class="photo-prev" type="button" aria-label="Previous image">‹</button><button class="photo-next" type="button" aria-label="Next image">›</button><span id="photo-count" role="status">1 / ${frames.length} · ${esc(a.label)}</span></div><div class="detail-thumbs">${frames.map((f, i) => `<button type="button" data-photo="${i}" data-src="${esc(f.src)}"${f.srcset ? ` data-srcset="${esc(f.srcset)}" data-sizes="${f.view === 'detail' || (i === 1 && f.view === 'worn') ? SIZES.productZoom : SIZES.product}"` : ''} data-label="${esc(f.label)}" data-mode="${f.view}" aria-label="${esc(f.label)}" aria-pressed="${i === 0}"><img src="${esc(d.images[d.frames[i].image].variants?.[0].url ?? f.src)}" alt="" width="100" height="125" loading="lazy"></button>`).join('')}</div><div class="gallery-dots" role="group" aria-label="Product gallery images">${frames.map((f, i) => `<button type="button" data-photo-dot="${i}" aria-label="Image ${i + 1} of ${frames.length}: ${esc(f.label)}" aria-pressed="${i === 0}"></button>`).join('')}</div>${frames.some(f => /not print proof/i.test(f.label)) ? '<p class="mobile-concept-caution" id="mobile-concept-caution" hidden>Concept imagery · not a print proof.</p>' : ''}</div><div class="info"><p class="kicker">BATCH 01 · ${d.tier}</p><div class="product-title-row"><h1>${esc(d.name)}</h1>${shareControl}</div><p class="price">${money(d.price)} ${d.mrp > d.price ? `<s>MRP ${money(d.mrp)}</s>` : ''}</p><p class="spec">${esc(d.fit)} · ${esc(d.fabric)}</p><p>${esc(d.description)}</p><div class="size-picker"><div class="size-heading"><strong>Choose a size</strong><button type="button" id="size-guide-button">Measurements ↓</button></div><div id="product-sizes" role="group" aria-label="Select size">${d.sizes.map((s) => `<button type="button" data-size="${esc(s.label)}" aria-pressed="false">${esc(s.label)}</button>`).join('')}</div><p id="size-message" role="status">Choose your usual size or compare measurements.</p></div>${buy}<a class="fit-help" href="https://wa.me/916000095353?text=Hi%20ADRENL%2C%20I%20have%20a%20question%20about%20fit." target="_blank" rel="noopener noreferrer">Questions about fit? WhatsApp us <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></a><p class="notice">Concept imagery. ${d.availability.cap} numbered pieces shared across all twelve designs. </p><details id="product-size-guide"><summary>Size measurements (inches)</summary><table><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>${d.sizes.map((s) => `<tr><th>${esc(s.label)}</th><td>${s.chest}</td><td>${s.length}</td></tr>`).join('')}</tbody></table></details><details><summary>Care</summary><p>Wash cold, inside out.</p></details><details><summary>Delivery &amp; exchanges</summary><p>Tracked delivery usually takes 3–7 working days after dispatch. One free size exchange within 7 days of delivery, unworn and unwashed with tags. See the shipping and refund policies.</p></details></div></article><section><h2>Explore more designs</h2><div class="related">${d.related.map(related).join('')}</div><a class="all" href="/#collection">All twelve designs →</a></section></main>${FOOTER}<script src="/batch01/product.js?v=${m.v}" defer></script></body></html>`;
}

const SITE = 'https://adrenl.com';
export function shareCard(d: Design, card?: Card) {
  const cover = card?.cover ?? (d.images[d.frames[0].image]);
  const price = d.price, mrp = Math.max(d.mrp, price);
  const v = [d.media ?? card?.media ?? 'legacy', price, mrp, cover.url].join('|');
  // A new URL when the backend changes media or prices, so social caches can request a new card.
  let h = 2166136261;
  for (let i = 0; i < v.length; i++) h = Math.imul(h ^ v.charCodeAt(i),16777619);
  return { name: d.name, price, mrp, cover, url: SITE + '/b01/share/' + encodeURIComponent(d.id) + '.jpg?v=' + (h>>>0).toString(36) };
}
