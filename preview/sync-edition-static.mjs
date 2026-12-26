/* Rebuild the initial catalogue HTML from the exact local interactive catalogue.
   Run from any path: node preview/sync-edition-static.mjs */
import fs from 'node:fs';
import vm from 'node:vm';
const js = fs.readFileSync(new URL('../public/edition-study.js', import.meta.url), 'utf8');
const extract = (start,end) => {
  const a=js.indexOf(start), b=js.indexOf(end,a+start.length);
  if(a<0||b<0) throw Error('Missing catalogue source markers');
  return js.slice(a,b);
};
const {products,cardMarkup}=vm.runInNewContext([
  extract('const money','const sizes'),
  extract('const priceMarkup','let activeProduct'),
  extract('function photoClass','function renderGrid'),
  ';({products,cardMarkup})'
].join('\n'));
const file=new URL('../public/art-direction.html',import.meta.url);
let html=fs.readFileSync(file,'utf8');
function replace(name,content){
 const a='<!--'+name+':start-->',b='<!--'+name+':end-->';
 const i=html.indexOf(a),j=html.indexOf(b,i+a.length);
 if(i<0||j<0)throw Error('Missing HTML marker: '+name);
 html=html.slice(0,i+a.length)+content+html.slice(j);
}
const sharedFooter=fs.readFileSync(new URL('edition-footer.html',import.meta.url),'utf8').trim();
replace('edition-footer',sharedFooter);
replace('edition-cards',products.map(cardMarkup).join('\n'));
const schema={'@context':'https://schema.org','@type':'ItemList',name:'ADRENL Batch 01: local preview',numberOfItems:products.length,itemListElement:products.map((p,i)=>({'@type':'ListItem',position:i+1,name:p.name,description:p.desc,url:'/edition/tees/'+p.id}))};
replace('edition-schema','<script type="application/ld+json">'+JSON.stringify(schema).replace(/</g,'\\u003c')+'</script>');
fs.writeFileSync(file,html.split('\n').map(line=>line.trimEnd()).join('\n'));
console.log('Synced '+products.length+' cards from local catalogue.');

// Isolated static preview pages: all facts are rendered in HTML, no JS
// dependency and no live offers, cookies, analytics or external scripts.
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>'₹'+n.toLocaleString('en-IN');
const detailUrl=p=>'/edition/tees/'+p.id;
const out=new URL('../public/edition-products/',import.meta.url);
fs.mkdirSync(out,{recursive:true});
for(const p of products){
 const heading=p.name+' | ADRENL Batch 01';
 const description=p.name+': '+p.tier+' oversized graphic tee in 240 GSM cotton French terry. '+p.desc+' Preview price '+money(p.price)+'.';
 const schema={'@context':'https://schema.org','@type':'Product',name:'ADRENL '+p.name,description:p.desc+' Oversized graphic tee in 240 GSM cotton French terry. Design preview.',image:p.photos.map(x=>x.src).filter((x,i,a)=>a.indexOf(x)===i),brand:{'@type':'Brand',name:'ADRENL'},material:'Cotton French terry',category:'Graphic T-shirts'};
 const related=products.filter(x=>x.id!==p.id).slice(0,4);
 const photos=p.photos;
 const doc=`<!doctype html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow,noarchive"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'none'; form-action 'none'; object-src 'none'; base-uri 'none'"><title>${esc(heading)}</title><meta name="description" content="${esc(description)}"><meta property="og:title" content="${esc(heading)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="/edition-og/${esc(p.id)}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${esc(p.name)}: ADRENL Batch 01"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${esc(heading)}"><meta name="twitter:description" content="${esc(description)}"><meta name="twitter:image" content="/edition-og/${esc(p.id)}.jpg"><meta property="og:type" content="website"><link rel="stylesheet" href="/edition-product.css"><link rel="stylesheet" href="/edition-footer.css"><script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script></head><body><header><a href="/#collection">← Batch 01</a><a class="brand" href="/"><img src="/logo.svg" width="25" height="25" alt="">ADRENL</a><a class="header-bag" href="/?bag=1#collection" aria-label="Open preview shopping bag"><svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19"><path d="M5 8h14l1 14H4L5 8Zm4 0V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"/></svg> Bag <span id="header-bag-count">0</span></a></header><main><article data-product-id="${esc(p.id)}" data-product-price="${p.price}"><div class="gallery"><div class="product-stage"><img id="main-photo" class="primary-photo" data-mode="worn" src="${esc(photos[0].src)}" alt="${esc(p.name+': '+photos[0].label)}" width="800" height="1000" fetchpriority="high"><button class="photo-prev" type="button" aria-label="Previous image">‹</button><button class="photo-next" type="button" aria-label="Next image">›</button><span id="photo-count" role="status">1 / ${photos.length} · ${esc(photos[0].label)}</span></div><div class="detail-thumbs">${photos.map((x,i)=>`<button type="button" data-photo="${i}" data-src="${esc(x.src)}" data-label="${esc(x.label)}" data-mode="${x.detail?'detail':x.flat?'flat':'worn'}" aria-label="${esc(x.label)}" aria-pressed="${i===0}"><img src="${esc(x.src)}" alt="" width="100" height="125" loading="lazy"></button>`).join('')}</div></div><div class="info"><p class="kicker">BATCH 01 · ${esc(p.tier)}</p><h1>${esc(p.name)}</h1><p class="price">${money(p.price)} ${p.mrp>p.price?`<s>MRP ${money(p.mrp)}</s>`:''}</p><p class="spec">Oversized fit · 240 GSM cotton French terry</p><p>${esc(p.desc)}</p><div class="size-picker"><div class="size-heading"><strong>Choose a size</strong><button type="button" id="size-guide-button">Measurements ↓</button></div><div id="product-sizes" role="group" aria-label="Select size">${['S','M','L','XL','2XL'].map(size=>`<button type="button" data-size="${size}" aria-pressed="false">${size}</button>`).join('')}</div><p id="size-message" role="status">Choose your usual size or compare measurements.</p></div><button class="cta" id="product-add" type="button" disabled>Choose a size</button><p id="product-bag-status" role="status"></p><a class="view-bag" href="/?bag=1#collection">View your bag <span id="product-bag-count">0</span> →</a><a class="fit-help" href="https://wa.me/916000095353?text=Hi%20ADRENL%2C%20I%20have%20a%20question%20about%20fit." target="_blank" rel="noopener noreferrer">Questions about fit? WhatsApp us ↗</a><p class="notice">Concept imagery. 500 numbered pieces shared across all twelve designs. No order or number reserved.</p><details id="product-size-guide"><summary>Size measurements (inches)</summary><table><thead><tr><th>Size</th><th>Chest</th><th>Length</th></tr></thead><tbody>${[['S',40,27.5],['M',42,28],['L',44,28.5],['XL',46,29],['2XL',48,29.5]].map(r=>`<tr><th>${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></details><details><summary>Care</summary><p>Wash cold, inside out.</p></details><details><summary>Delivery &amp; exchanges</summary><p>Tracked delivery usually takes 3–7 working days after dispatch. One free size exchange within 7 days of delivery, unworn and unwashed with tags. Batch terms pending.</p></details></div></article><section><h2>Explore more designs</h2><div class="related">${related.map(x=>`<a href="${detailUrl(x)}"><img src="${esc(x.photos[0].src)}" alt="${esc(x.name+' worn concept')}" width="400" height="500" loading="lazy"><span>${esc(x.name)}</span><span>${money(x.price)}</span></a>`).join('')}</div><a class="all" href="/#collection">All twelve designs →</a></section></main><footer class="edition-shared-footer">${sharedFooter}</footer><script src="/edition-product.js" defer></script></body></html>`;
 fs.writeFileSync(new URL(p.id+'.html',out),doc);
}
// Production sitemap candidate, not exposed via the live sitemap endpoint until
// all 12 canonical /tees routes and actual server catalogue are launched.
const root='https://adrenl.com';
const paths=['/','/shipping','/refunds','/privacy','/terms',...products.map(p=>'/tees/'+p.id)];
fs.writeFileSync(new URL('edition-b-sitemap-candidate.xml',import.meta.url),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+paths.map(x=>'  <url><loc>'+root+x+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Generated '+products.length+' noindex product pages and '+paths.length+' candidate canonical sitemap entries.');

fs.writeFileSync(new URL('edition-og-input.json',import.meta.url),JSON.stringify(products.map(p=>({id:p.id,name:p.name,tier:p.tier,image:p.photos[0].src})),null,2));

const contract={batchId:'batch-01',currency:'INR',totalEditionCap:500,inventoryAuthority:'backend; no per-design caps or local reservations',status:'local preview mapping; actual backend SKUs must be reconciled prior to launch',items:products.map(p=>({designId:p.id,proposedSku:'ADRENL-B01-'+p.id.toUpperCase(),canonicalUrl:'https://adrenl.com/tees/'+p.id,ogImage:'https://adrenl.com/edition-og/'+p.id+'.jpg',name:p.name,tier:p.tier,price:p.price,mrp:p.mrp,sizes:['S','M','L','XL','XXL']}))};
fs.writeFileSync(new URL('edition-b-catalog-contract.json',import.meta.url),JSON.stringify(contract,null,2));
fs.writeFileSync(new URL('edition-b-llms-candidate.txt',import.meta.url),'# ADRENL Batch 01\n\n> Twelve oversized graphic tees in 240 GSM cotton French terry. One shared edition of 500 pieces, numbered after quality control.\n\n## Collection\n'+products.map(p=>'- ['+p.name+'](https://adrenl.com/tees/'+p.id+'): '+p.tier+'; '+p.desc+' INR '+p.price+'.').join('\n')+'\n\n## Pages\n- [Collection](https://adrenl.com/)\n- [Shipping](https://adrenl.com/shipping)\n- [Exchanges](https://adrenl.com/refunds)\n\nDraft for launch after canonical routes, final images, actual availability and verified policies are published.\n');
