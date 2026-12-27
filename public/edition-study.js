'use strict';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
// Explicit A/B review variants; ordinary section anchors keep the selected hero.
function applyHeroVariant() {
  const hash = location.hash.toLowerCase();
  if (hash === '#b' || hash === '#b-collection') document.documentElement.classList.add('hero-variant-b');
  else if (hash === '#a') document.documentElement.classList.remove('hero-variant-b');
  document.querySelector('.wordmark').setAttribute('href', document.documentElement.classList.contains('hero-variant-b') ? '/' : '#top');
  document.querySelectorAll('a[data-product]').forEach(a=>{if(document.documentElement.classList.contains('hero-variant-b'))a.removeAttribute('aria-haspopup');else a.setAttribute('aria-haspopup','dialog')});
  document.querySelector('.hero').setAttribute('aria-labelledby', document.documentElement.classList.contains('hero-variant-b') ? 'hero-title-b' : 'hero-title');
}
applyHeroVariant();
window.addEventListener('hashchange', applyHeroVariant);

const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
const ref = (id) => ({ src: '/img/revamp-preview/' + id + '.webp', label: 'Worn concept', flat: false });
const outfit = (id) => ({
  src: '/img/revamp-preview/' + id + '.webp',
  label: 'Full outfit · same image',
  flat: true,
});
const artFocus = (id) => ({
  src: '/img/revamp-preview/' + id + '.webp',
  label: 'Print crop · same image',
  flat: false,
  detail: true,
});
const lab = (id, name, label, flat = false) => ({ src: '/img/lab/' + id + '/' + name, label, flat });
const plate = (name, label) => ({ src: '/img/revamp-preview/pilot/' + name + '-plate.webp', label, flat: true });
const products = [
  {
    id: 'molten',
    name: 'Molten',
    tier: 'Signature',
    price: 1049,
    mrp: 1299,
    desc: 'A lone boat crosses a lake of fire.',
    photos: [
      lab('molten', 'back.webp', 'Worn back concept'),
      lab('molten', 'front.webp', 'Worn front concept'),
      plate('molten-back', 'Flat garment concept'),
      plate('molten-front', 'Flat front concept'),
      lab('molten', 'close.jpg', 'Artwork study', true),
    ],
  },
  {
    id: 'still-moving',
    name: 'Still Moving',
    tier: 'Signature',
    price: 1049,
    mrp: 1299,
    desc: 'Blue and white lettering curls into a breaking wave.',
    photos: [ref('still-moving'), outfit('still-moving'), artFocus('still-moving')],
  },
  {
    id: 'ridge',
    name: 'Ridge',
    tier: 'Core',
    price: 849,
    mrp: 1099,
    desc: 'Fine lines trace an unbroken mountain range across the shoulder blades.',
    photos: [
      lab('ridge', 'back.webp', 'Back concept'),
      lab('ridge', 'front.webp', 'Front concept'),
      { src: '/img/ridge-art.webp', label: 'Artwork study', flat: true },
    ],
  },
  {
    id: 'explore',
    name: 'Explore the Unknown',
    tier: 'Core',
    price: 999,
    mrp: 1099,
    desc: 'Three narrow panels frame a mountain pass in ochre and cream.',
    photos: [ref('explore'), outfit('explore')],
  },
  {
    id: 'summit',
    name: 'Summit',
    tier: 'Core',
    price: 899,
    mrp: 1099,
    desc: 'A snow line in cold blue, with the ADRENL wordmark just above the peak.',
    photos: [
      lab('summit', 'back.webp', 'Back concept'),
      lab('summit', 'front.webp', 'Front concept'),
      lab('summit', 'close.jpg', 'Artwork study', true),
    ],
  },
  {
    id: 'gravity',
    name: 'Gravity',
    tier: 'Collectible',
    price: 1349,
    mrp: 1599,
    desc: 'White lines bend around a hollow centre beneath lilac lettering.',
    photos: [ref('gravity'), outfit('gravity'), artFocus('gravity')],
  },
  {
    id: 'risk',
    name: 'No Story Without Risk',
    tier: 'Core',
    price: 899,
    mrp: 1099,
    desc: 'A single orange line breaks through the lettering and runs down the back.',
    photos: [ref('risk'), outfit('risk')],
  },
  {
    id: 'air',
    name: 'AIR',
    tier: 'Core',
    price: 899,
    mrp: 1099,
    desc: 'Fine gold lines sweep around the letters, leaving the black of the tee to form AIR.',
    photos: [{ ...ref('air'), label: 'Worn back concept' }, artFocus('air')],
  },
  {
    id: 'long-way-club',
    name: 'The Long Way Club',
    tier: 'Core',
    price: 899,
    mrp: 1099,
    desc: 'Flowing lettering and an arrow framed by layered mountain relief. Worn concept uses the original artwork; finished garment photography remains pending.',
    photos: [
      { src: '/img/revamp-preview/long-way-club-worn.webp', label: 'Worn studio concept' },
      { src: '/img/revamp-preview/long-way-club.webp', label: 'Original artwork proof', flat: true },
      { src: '/img/revamp-preview/long-way-club-worn.webp', label: 'Print crop · same concept', detail: true },
    ],
  },
  {
    id: 'villain-arc',
    name: 'Villain Arc',
    tier: 'Collectible',
    price: 1399,
    mrp: 1599,
    desc: 'A solitary figure set among stars above a dictionary-style definition.',
    photos: [ref('villain-arc'), outfit('villain-arc'), artFocus('villain-arc')],
  },
  {
    id: 'win-in-silence',
    name: 'Win in Silence',
    tier: 'Signature',
    price: 1099,
    mrp: 1299,
    desc: 'A warrior silhouette interrupts bold WIN lettering, with a restrained red accent.',
    photos: [ref('win-in-silence'), outfit('win-in-silence'), artFocus('win-in-silence')],
  },
  {
    id: 'before-city-wakes',
    name: 'Before the City Wakes',
    tier: 'Core',
    price: 849,
    mrp: 1099,
    desc: 'A single illuminated office window stands out against the dark city facade.',
    photos: [ref('before-city-wakes'), outfit('before-city-wakes'), artFocus('before-city-wakes')],
  },
];
const merchandisingOrder=['villain-arc','molten','ridge','gravity','still-moving','explore','summit','risk','air','long-way-club','win-in-silence','before-city-wakes'];
products.sort((a,b)=>merchandisingOrder.indexOf(a.id)-merchandisingOrder.indexOf(b.id));

const sizes = [
  ['S', 40, 27.5],
  ['M', 42, 28],
  ['L', 44, 28.5],
  ['XL', 46, 29],
  ['2XL', 48, 29.5],
];
const productById = (id) => products.find((p) => p.id === id);
const priceMarkup = (p) =>
  `<span class="current-price">${money(p.price)}</span>${p.proposedPrice ? '<span class="mrp">Proposed price</span>' : p.mrp > p.price ? `<span class="mrp">MRP <s class="mrp-cut">${money(p.mrp)}</s></span>` : ''}`;
let activeProduct, activeSize, imageIndex, zoomed, galleryTimer;
let filter = 'All';
const CART_KEY='adrenl-batch01-preview-cart-v1';
const bag = [];
try {
  const stored = JSON.parse(sessionStorage.getItem(CART_KEY)||'[]');
  if (Array.isArray(stored)) for (const row of stored) {
    const p = productById(row.id);
    if(p && sizes.some(s=>s[0]===row.size) && Number.isInteger(row.qty) && row.qty>0 && row.qty<=500) bag.push({...p,size:row.size,qty:row.qty});
  }
} catch {}
function saveBag(){try{sessionStorage.setItem(CART_KEY,JSON.stringify(bag.map(({id,size,qty})=>({id,size,qty}))));}catch{}}
const dialogs = {
  product: $('#product-dialog'),
  bag: $('#bag-dialog'),
  edition: $('#edition-dialog'),
  checkout: $('#checkout-dialog'),
  help: $('#help-dialog'),
};
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollMode = () => (reduced() ? 'instant' : 'smooth');
// Native lazy loading can fetch the entire twelve-tee grid on a tall phone.
const nearby =
  'IntersectionObserver' in window
    ? new IntersectionObserver(
        (entries) => {
          for (const { target, isIntersecting } of entries)
            if (isIntersecting) {
              target.src = target.dataset.src;
              nearby.unobserve(target);
            }
        },
        { rootMargin: '180px 0px' }
      )
    : null;
function photoClass(ph) {
  return ph.flat ? 'is-flat' : ph.detail ? 'is-artfocus' : '';
}
function cardMarkup(p) {
      const frames = p.photos,
        first = frames[0];
      const feature = p.tier === 'Signature';
      const inset = false;
      const alt = frames[1];
      return `<article class="product-card${feature ? ' featured' : ''}" data-id="${p.id}">
    <div class="media-shell">
     <a href="/edition/tees/${p.id}" class="product-media" data-product="${p.id}" data-card-image="0" aria-label="View ${
        p.name
      }, ${p.tier}, ${money(p.price)}" aria-haspopup="dialog">
       <img class="primary ${photoClass(first)} ${inset ? 'has-inset' : ''}" src="${first.src}" data-src="${first.src}" width="800" height="1000" alt="${
        p.name
      }: ${first.label}" loading="lazy" decoding="async">
       ${
         inset
           ? `<img class="signature-inset" data-src="${frames[2].src}" alt="Molten on body" loading="lazy" decoding="async">`
           : ''
       }
       <img class="secondary ${photoClass(alt)}" data-src="${alt.src}" alt="" decoding="async">
     </a>
     <button class="card-next" type="button" data-card-next="${p.id}" aria-label="Next image of ${
        p.name
      }"><span>1 / ${frames.length}</span> ›</button>
    </div>
    <a href="/edition/tees/${p.id}" class="card-meta" tabindex="-1" data-product="${p.id}" aria-haspopup="dialog">
     <span><span class="product-name">${p.name}</span><span class="product-tier">${p.tier}</span></span>
     <span class="price-stack">${priceMarkup(p)}</span>
     <span class="b-only card-shop-action">Choose size <span aria-hidden="true">↗</span></span>
    </a>
   </article>`;
}
function renderGrid() {
  const selected = products.filter((p) => filter === 'All' || p.tier === filter);
  $('#filter-status').textContent = selected.length + (selected.length === 1 ? ' design' : ' designs') + ' shown';
  const grid = $('#product-grid');
  const existing = [...grid.children];
  if (existing.length !== selected.length || existing.some((card,i)=>card.dataset.id !== selected[i].id || card.querySelector('.current-price')?.textContent !== money(selected[i].price))) grid.innerHTML = selected.map(cardMarkup).join('');
  $$('a[data-product]').forEach(a=>{if(document.documentElement.classList.contains('hero-variant-b')) a.removeAttribute('aria-haspopup');});
  $$('[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
  nearby?.disconnect();
  $$('.primary,.signature-inset,.pair-photo img[data-src]').forEach((img) => {
    if (img.getAttribute('src')) return;
    if (nearby) nearby.observe(img);
    else img.src = img.dataset.src;
  });
  $$('.product-media').forEach((button) =>
    button.onpointerenter = (e) => {
      if (e.pointerType === 'touch') return;
      const img = button.querySelector('.secondary');
      if (img.complete && img.naturalWidth) button.classList.add('secondary-ready');
      else img.addEventListener('load', () => button.classList.add('secondary-ready'), { once: true });
      if (!img.src) img.src = img.dataset.src;
    }
  );
}
function setFilter(next) {
  if (filter === next) return;
  filter = next;
  renderGrid();
  $$('.product-card').forEach((c) => c.classList.add('filtered-in'));
}
function showDialog(d) {
  if (d.open) return;
  // Help stacks above the active product so the selected size and focus survive.
  if (d !== dialogs.help && !(d === dialogs.edition && dialogs.product.open)) for (const other of Object.values(dialogs)) if (other.open) other.close();
  d.classList.remove('closing');
  d.showModal();
  d.scrollTop = 0;
  document.body.classList.add('modal-lock');
  autoFilm();
}
function closeDialog(d) {
  if (!d.open || d.classList.contains('closing')) return;
  if (reduced()) {
    d.close();
    return;
  }
  d.classList.add('closing');
  setTimeout(() => {
    if (d.classList.contains('closing')) d.close();
  }, 210);
}
for (const d of Object.values(dialogs)) {
  d.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeDialog(d);
  });
  d.addEventListener('click', (e) => {
    if (e.target === d) closeDialog(d);
  });
  d.addEventListener('close', () => {
    if (!$('dialog[open]')) document.body.classList.remove('modal-lock');
    autoFilm();
  });
}
function renderGallery(i, animate = true) {
  if (!activeProduct) return;
  const n = activeProduct.photos.length;
  imageIndex = (i + n) % n;
  const photo = activeProduct.photos[imageIndex],
    img = $('#gallery-photo'),
    frame = $('#gallery-frame');
  clearTimeout(galleryTimer);
  zoomed = false;
  frame.classList.remove('zoomed');
  const apply = () => {
    img.src = photo.src;
    img.alt = activeProduct.name + ': ' + photo.label;
    img.classList.toggle('is-flat', photo.flat);
    img.classList.toggle('is-artfocus', Boolean(photo.detail));
    img.classList.remove('switching');
  };
  if (animate && !reduced()) {
    img.classList.add('switching');
    galleryTimer = setTimeout(apply, 100);
  } else apply();
  $('#image-count').textContent = imageIndex + 1 + ' / ' + n;
  $('#image-label').textContent = photo.label;
  $('#gallery-prev').disabled = n < 2;
  $('#gallery-next').disabled = n < 2;
  $('#gallery-prev').hidden = n < 2;
  $('#gallery-next').hidden = n < 2;
  $$('#gallery-thumbs button').forEach((b, j) => b.setAttribute('aria-pressed', String(j === imageIndex)));
  $('#zoom').setAttribute('aria-label', 'Zoom product image');
  $('#zoom').setAttribute('aria-pressed', 'false');
}
function openProduct(id) {
  const p = productById(id);
  if (!p) return;

  activeProduct = p;
  for (const detail of $$('.pdp-detail details')) detail.open = false;
  activeSize = '';
  imageIndex = 0;
  zoomed = false;

  $('#pdp-title').textContent = p.name;
  $('#pdp-tier').textContent = p.tier + ' · Concept preview';
  $('#pdp-price').innerHTML = priceMarkup(p);
  $('#pdp-description').textContent = p.desc;
  $('.pdp-gallery').classList.toggle('single', p.photos.length === 1);
  $('#gallery-thumbs').hidden = p.photos.length === 1;
  $('#gallery-thumbs').innerHTML = p.photos
    .map(
      (ph, j) =>
        '<button type="button" data-image="' +
        j +
        '" aria-label="' +
        ph.label +
        '" aria-pressed="false"><img src="' +
        ph.src +
        '" class="' +
        (ph.flat ? 'is-flat' : ph.detail ? 'is-artfocus' : '') +
        '" alt="' +
        ph.label +
        '"></button>'
    )
    .join('');
  $('#size-options').innerHTML = sizes
    .map((s) => '<button type="button" data-size="' + s[0] + '" aria-pressed="false">' + s[0] + '</button>')
    .join('');
  $('#size-table').innerHTML = sizes
    .map(
      (s) =>
        '<tr><th scope="row">' +
        s[0] +
        '</th><td>' +
        s[1] / 2 +
        '″</td><td>' +
        s[1] +
        '″</td><td>' +
        s[2] +
        '″</td></tr>'
    )
    .join('');
  $('#size-feedback').textContent = 'Flat chest width 20–24″ · Length 27½–29½″';
  $('#add-to-bag').disabled = true;
  $('#add-to-bag').textContent = 'Choose a size';
  const quote = priceBag([...bag, { ...p, qty: 1 }]);
  $('#pair-feedback').textContent = quote.saving
    ? `Bundle preview · ${money(quote.total)} together, saving ${money(quote.saving)}.`
    : 'Build a pair for up to ₹1,899, or three for up to ₹2,499.';
  renderGallery(0, false);
  dialogs.product.scrollTop = 0;
  showDialog(dialogs.product);
}
function selectSize(sz) {
  if (!activeProduct) return;
  activeSize = sz;
  $$('#size-options button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.size === sz)));
  const row = sizes.find((s) => s[0] === sz);
  $('#size-feedback').textContent =
    sz + ' · Flat ' + row[1] / 2 + '″ · Chest ' + row[1] + '″ · Length ' + row[2] + '″';
  if (matchMedia('(max-width:760px)').matches)
    $('#size-feedback').scrollIntoView({ block: 'nearest', behavior: scrollMode() });
  $('#add-to-bag').disabled = false;
  $('#add-to-bag').textContent = 'Add to bag · ' + money(activeProduct.price);
}
// Preview offer: choose the least expensive combination of singles, pairs and trios.
function priceBag(lines) {
  const units = lines.flatMap(p => Array(p.qty).fill(p.price)).sort((a,b)=>b-a);
  const count=units.length, items=units.reduce((sum,p)=>sum+p,0);
  const best=[0];
  for(let i=1;i<=count;i++){
    best[i]=best[i-1]+units[i-1];
    if(i>=2)best[i]=Math.min(best[i],best[i-2]+1899);
    if(i>=3)best[i]=Math.min(best[i],best[i-3]+2499);
  }
  const total=best[count];return {count,items,saving:items-total,total};
}
function bundleNudge(lines){
  const current=priceBag(lines);if(current.count<1||current.count>=3)return '';
  const candidates=products.filter(p=>!lines.some(x=>x.id===p.id)).map(p=>({p,quote:priceBag([...lines,{...p,qty:1}])})).sort((a,b)=>(b.quote.saving-current.saving)-(a.quote.saving-current.saving));
  const {p,quote}=candidates[0];const more=quote.total-current.total;const extraSaving=quote.saving-current.saving;
  return `<div class="bundle-nudge"><div class="bundle-nudge-top"><b>${current.count===1?'Complete your pair':'Complete your trio'}</b><span>${current.count}/3 selected</span></div><div class="bundle-meter" aria-label="${current.count} of three tees selected">${[1,2,3].map(i=>`<span class="${i<=current.count?'filled':''}"></span>`).join('')}</div><div class="bundle-pick"><img src="${p.photos[0].src}" alt=""><div class="bundle-pick-info"><b>${p.name}</b><small><strong>+${money(more)}</strong> to your total${extraSaving>0?' · Save '+money(extraSaving)+' more':''}</small><div class="bundle-quick"><label><span class="sr-only">Size</span><select data-quick-size aria-label="Size for ${p.name}">${sizes.map(([size])=>`<option value="${size}"${size===lines[lines.length-1].size?' selected':''}>Size ${size}</option>`).join('')}</select></label><button type="button" data-quick-add="${p.id}" aria-label="Add ${p.name} to bag"><span aria-hidden="true">+</span></button></div></div></div><button type="button" class="under" data-continue>Choose a different tee ↗</button></div>`;
}
function totals() {
  const { items, saving, total } = priceBag(bag);
  return `<div class="bag-total-row"><span>Items</span><span>${money(items)}</span></div>
  ${
    saving
      ? `<div class="bag-total-row bag-saving"><span>Bundle saving</span><span>−${money(
          saving
        )}</span></div>`
      : ''
  }
  <div class="bag-total-row bag-total"><span>Subtotal</span><strong>${money(total)}</strong></div>
  <small>Delivery charge pending · Preview only</small>`;
}
function addToBag() {
  if (!activeProduct || !activeSize) return;
  const line = bag.find((x) => x.id === activeProduct.id && x.size === activeSize);
  if (line) line.qty++;
  else bag.push({ ...activeProduct, size: activeSize, qty: 1 });
  openBag();
  announceBag(activeProduct.name + ' ' + activeSize + ' added');
}
function renderBag() {
  saveBag();
  const { count, saving } = priceBag(bag);
  $('.bag-count').textContent = count;
  $('[data-bag]').setAttribute('aria-label', `Open shopping bag, ${count} items`);
  $('#drawer-count').textContent = '(' + count + ')';
  $('#bag-content').innerHTML = bag.length
    ? bag
        .map((p, i) => {
          const label = p.name + ' size ' + p.size;
          return `<div class="bag-item" role="listitem">
   <img src="${p.photos[0].src}" alt="">
   <div><h3>${p.name}</h3><span>Size ${p.size} · ${p.tier}</span>
    <div class="quantity">
     <button type="button" data-less="${i}" aria-label="Decrease quantity of ${label}" ${
            p.qty === 1 ? 'disabled' : ''
          }>−</button>
     <span>Qty ${
       p.qty
     }</span><button type="button" data-more="${i}" aria-label="Increase quantity of ${label}">+</button>
    </div>
   </div>
   <div class="line-total">${money(
     p.price * p.qty
   )}<button class="under" type="button" data-remove="${i}" aria-label="Remove ${label}">Remove</button></div>
  </div>`;
        })
        .join('')
    : '<p class="empty-bag" role="listitem">Your bag is empty.</p>';
  const sugg = $('#bag-suggestion');
  sugg.hidden = !count || count>=3;
  sugg.innerHTML = bundleNudge(bag);
  $('#bag-summary').innerHTML = bag.length
    ? `${totals()}
  <p>Usually 3–7 working days after dispatch. Try a PIN at checkout for example dates.</p>
  <button type="button" class="primary-action" data-checkout>Continue to checkout preview</button>
  <button type="button" class="under" data-continue>Continue shopping</button>`
    : '<button type="button" class="primary-action" data-continue>Explore the collection</button>';
}
function openBag() {
  renderBag();
  showDialog(dialogs.bag);
}
function announceBag(message) {
  const { count, total } = priceBag(bag);
  $('#bag-status').textContent = `${message}. ${count} items. Subtotal ${money(total)}.`;
  for (const el of [$('.bag-count'), $('#drawer-count')]) {
    el.classList.remove('count-pop');
    void el.offsetWidth;
    el.classList.add('count-pop');
  }
}
function changeLine(index, action) {
  const line = bag[index];
  if (action === 'remove') bag.splice(index, 1);
  else line.qty += action === 'more' ? 1 : -1;
  renderBag();
  const i = Math.min(index, bag.length - 1);
  const target = $(`[data-${action}="${i}"]:enabled`) || $(`[data-more="${i}"]`) || $('[data-continue]');
  target.focus();
  announceBag(line.name + (action === 'remove' ? ' removed' : ' quantity ' + line.qty));
}
function help() {
  const subject = dialogs.product.open
    ? activeProduct.name + (activeSize ? ' in size ' + activeSize : '')
    : 'Batch 01';
  $('#draft').textContent = `Hi ADRENL, could you help me with the fit of ${subject}?`;
  $('#copy-status').textContent = '';
  showDialog(dialogs.help);
}
$('#copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('#draft').textContent);
    $('#copy-status').textContent = 'Copied.';
  } catch {
    $('#copy-status').textContent = 'Select the message above to copy it manually.';
  }
});
function browse() {
  if (dialogs.bag.open) dialogs.bag.close();
  if (dialogs.checkout.open) dialogs.checkout.close();
  setFilter('All');
  $('#collection').focus({ preventScroll: true });
  $('#collection').scrollIntoView({ behavior: scrollMode() });
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('button,a');
  if (!el) return;
  if (el.matches('.wordmark') && document.documentElement.classList.contains('hero-variant-b')) {
    e.preventDefault();
    history.replaceState(null, '', location.pathname === '/' ? '/' : '#b');
    window.scrollTo({ top: 0, behavior: scrollMode() });
  }
  if (el.matches('[data-filter]')) setFilter(el.dataset.filter);
  if (el.matches('[data-product]')) {

    if (e.detail && el.classList.contains('product-media') && el.dataset.swiped === '1') {
      el.dataset.swiped = '0';
      e.preventDefault();
      return;
    }
    const isB = document.documentElement.classList.contains('hero-variant-b');
    if (isB) {
      if (el.matches('a')) return;
      location.assign('/edition/tees/' + el.dataset.product);
      return;
    }
    if (el.matches('a')) { if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return; e.preventDefault(); }
    openProduct(el.dataset.product);
  }
  if (el.matches('[data-image]')) renderGallery(Number(el.dataset.image));
  if (el.matches('[data-card-next]')) {
    const card = el.closest('.product-card').querySelector('.product-media');
    stepCardImage(card, 1);
  }
  if (el.matches('[data-size]')) selectSize(el.dataset.size);
  if (el.matches('[data-edition]')) {
    for (const img of $$('.edition-card img[data-src]')) if (!img.src) img.src = img.dataset.src;
    showDialog(dialogs.edition);
  }
  if (el.matches('[data-bag]')) openBag();
  if (el.matches('[data-checkout]')) openCheckout();
  if (el.matches('[data-close]')) closeDialog(el.closest('dialog'));
  for (const action of ['less', 'more', 'remove'])
    if (el.matches('[data-' + action + ']')) changeLine(Number(el.dataset[action]), action);
  if (el.matches('[data-quick-add]')) {
    const p=productById(el.dataset.quickAdd), size=el.closest('.bundle-nudge').querySelector('[data-quick-size]').value;
    if(!p||!sizes.some(s=>s[0]===size))return;
    const line=bag.find(x=>x.id===p.id&&x.size===size);
    if(line)line.qty++;else bag.push({...p,size,qty:1});
    renderBag();if(dialogs.checkout.open)renderCheckoutOrder();
    announceBag(p.name+' '+size+' added');return;
  }
  if (el.matches('[data-suggest]')) { if(document.documentElement.classList.contains('hero-variant-b')) location.assign('/edition/tees/'+el.dataset.suggest); else openProduct(el.dataset.suggest); }
  if (el.matches('[data-continue],[data-pair],a[href="#collection"]')) {
    e.preventDefault();
    if (document.documentElement.classList.contains('hero-variant-b')) history.replaceState(null, '', location.pathname === '/' ? '#collection' : '#b-collection');
    browse();
  }
  if (el.matches('[data-help]')) help();
});
$('#add-to-bag').addEventListener('click', addToBag);
$('#gallery-prev').addEventListener('click', () => renderGallery(imageIndex - 1));
$('#gallery-next').addEventListener('click', () => renderGallery(imageIndex + 1));
$('#zoom').addEventListener('click', () => {
  zoomed = !zoomed;
  $('#zoom').setAttribute('aria-pressed', String(zoomed));
  $('#gallery-frame').classList.toggle('zoomed', zoomed);
  $('#zoom').setAttribute('aria-label', zoomed ? 'Zoom out' : 'Zoom product image');
});
$('#size-guide-link').addEventListener('click', () => {
  const guide = $('#size-guide');
  guide.open = true;
  guide.querySelector('summary').focus({ preventScroll: true });
  guide.scrollIntoView({ behavior: scrollMode(), block: 'nearest' });
});
let startX = 0,
  startY = 0;
$('#gallery-frame').addEventListener(
  'touchstart',
  (e) => {
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
  },
  { passive: true }
);
$('#gallery-frame').addEventListener(
  'touchend',
  (e) => {
    const dx = e.changedTouches[0].clientX - startX,
      dy = e.changedTouches[0].clientY - startY;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) && !zoomed) renderGallery(imageIndex + (dx < 0 ? 1 : -1));
  },
  { passive: true }
);
document.addEventListener('keydown', (e) => {
  if (
    dialogs.product.open &&
    !dialogs.help.open &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
    !e.target.matches('input,textarea,select,[contenteditable=true]') &&
    activeProduct &&
    activeProduct.photos.length > 1
  ) {
    e.preventDefault();
    renderGallery(imageIndex + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
function updateNav() {
  $('#masthead').classList.toggle('scrolled', scrollY > 10);
}
addEventListener('scroll', updateNav, { passive: true });
function stepCardImage(card, step) {
  const p = productById(card.dataset.product),
    frames = p.photos;
  if (frames.length < 2) return;
  let i = (Number(card.dataset.cardImage || 0) + step + frames.length) % frames.length;
  const ph = frames[i],
    im = card.querySelector('.primary');

  card.classList.add('manual-frame');
  im.classList.add('switching-card');
  nearby?.unobserve(im);
  im.src = ph.src;
  im.alt = p.name + ': ' + ph.label;
  im.classList.toggle('is-flat', ph.flat);
  im.classList.toggle('is-artfocus', Boolean(ph.detail));
  setTimeout(() => im.classList.remove('switching-card'), 90);
  card.dataset.cardImage = String(i);
  const counter = card.closest('.product-card').querySelector('.card-next span');
  if (counter) counter.textContent = i + 1 + ' / ' + frames.length;
}
let touchCard = null,
  cardX = 0,
  cardY = 0;
$('#product-grid').addEventListener(
  'touchstart',
  (e) => {
    touchCard = e.target.closest('.product-media');
    if (!touchCard) return;
    touchCard.dataset.swiped = '0';
    cardX = e.touches[0].clientX;
    cardY = e.touches[0].clientY;
  },
  { passive: true }
);
$('#product-grid').addEventListener(
  'touchend',
  (e) => {
    if (!touchCard) return;
    const dx = e.changedTouches[0].clientX - cardX,
      dy = e.changedTouches[0].clientY - cardY;
    if (
      Math.abs(dx) > 42 &&
      Math.abs(dx) > Math.abs(dy) &&
      productById(touchCard.dataset.product).photos.length > 1
    ) {
      stepCardImage(touchCard, dx < 0 ? 1 : -1);
      touchCard.dataset.swiped = '1';
    }
    touchCard = null;
  },
  { passive: true }
);
// True time to the scheduled launch; never an invented sale or stock timer.
// A production stock indicator must be backed by reconciled, verified order data.
const launchAt = Date.parse('2027-01-15T13:00:00+05:30');
function updateLaunch() {
  const delta = launchAt - Date.now(),
    clock = $('#launch-clock');
  if (delta <= 0) {
    clock.textContent = 'Local preview only';
    return;
  }
  const secs = Math.floor(delta / 1000),
    d = Math.floor(secs / 86400),
    h = Math.floor((secs % 86400) / 3600),
    m = Math.floor((secs % 3600) / 60);
  const two = (x) => String(x).padStart(2, '0');
  clock.textContent =
    delta < 3600000 ? `${two(m)}m ${two(secs % 60)}s` : `${d ? d + 'd ' : ''}${two(h)}h ${two(m)}m`;
  setTimeout(updateLaunch, (delta % (delta <= 3600000 ? 1000 : 60000)) + 25);
}
updateLaunch();
renderGrid();
if (location.hash.toLowerCase() === '#b-collection') requestAnimationFrame(() => $('#collection').scrollIntoView({block:'start',behavior:'instant'}));
renderBag();
updateNav();

// Automatic editorial motion only when substantially visible. User control,
// reduced motion and data-saving always take precedence over the effect.
const inlineFilm = $('#inline-motion'),
  filmToggle = $('#film-toggle');
let filmVisible = false,
  filmManualPause = false,
  filmManualPlay = false;
const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');
const dataQuery = matchMedia('(prefers-reduced-data: reduce)');
const saveMotion = () => dataQuery.matches || Boolean(navigator.connection?.saveData);
function filmLabel() {
  const playing = !inlineFilm.paused;
  filmToggle.setAttribute('aria-pressed', String(playing));
  filmToggle.setAttribute('aria-label', playing ? 'Pause campaign film' : 'Play campaign film');
  const footerFilm = $('#footer-film-toggle');
  if (footerFilm) { footerFilm.setAttribute('aria-pressed', String(!filmManualPause)); footerFilm.textContent = filmManualPause ? 'Enable campaign motion' : 'Disable campaign motion'; }
  if (playing) inlineFilm.classList.add('ready');
}
// The picture selects the first frame without fetching either MP4.
const portrait = matchMedia($('.hero-media source').media);
let posterPainted = false;
function syncPoster() {
  inlineFilm.poster = portrait.matches ? $('.hero-media source').srcset : $('.hero-media img').src;
  inlineFilm.dataset.src = portrait.matches ? '/img/revamp-preview/edition/mobile-campaign-clean-loop.mp4' : '/img/revamp-preview/edition/desktop-summit-b01-18-pingpong.mp4';
}
syncPoster();
portrait.addEventListener('change', () => {
  inlineFilm.classList.remove('ready');
  inlineFilm.removeAttribute('src');
  inlineFilm.load();
  syncPoster();
  autoFilm();
});
function autoFilm() {
  if (!inlineFilm) return;
  const eligible =
    posterPainted &&
    filmVisible &&
    !$('dialog[open]') &&
    !document.hidden &&
    !filmManualPause &&
    (filmManualPlay || (!reducedQuery.matches && !saveMotion()));
  if (!eligible) {
    inlineFilm.pause();
    return;
  }
  if (!inlineFilm.getAttribute('src')) inlineFilm.src = inlineFilm.dataset.src;
  inlineFilm.muted = true;
  inlineFilm.play().catch(() => filmLabel());
}
for (const event of ['playing', 'pause', 'error', 'ended']) inlineFilm.addEventListener(event, filmLabel);
inlineFilm.addEventListener('error',()=>inlineFilm.classList.remove('ready'));
filmToggle.addEventListener('click', () => {
  filmManualPause = !inlineFilm.paused;
  filmManualPlay = !filmManualPause;
  autoFilm();
});
$('#footer-film-toggle')?.addEventListener('click', () => {
  filmManualPause = !filmManualPause;
  filmManualPlay = !filmManualPause;
  autoFilm();
  filmLabel();
});
if ('IntersectionObserver' in window) {
  new IntersectionObserver(
    ([entry]) => {
      filmVisible = entry.isIntersecting && entry.intersectionRatio >= 0.4;
      autoFilm();
    },
    { threshold: [0, 0.4] }
  ).observe(inlineFilm);
} else {
  filmToggle.addEventListener('click', () => {
    filmVisible = true;
    autoFilm();
  });
}
// Wait for a rendered poster and a paint boundary, even on a warm cache.
async function startCampaign() {
  const poster = $('.hero-media img');
  try {
    await poster.decode();
  } catch {
    /* Playback can still recover from a missing poster. */
  }
  // A fast decode can finish before the compositor presents the first frame.
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('paint')) {
    await new Promise((resolve) => {
      const observer = new PerformanceObserver((list) => {
        if (!list.getEntriesByName('first-contentful-paint').length) return;
        observer.disconnect();
        resolve();
      });
      observer.observe({ type: 'paint', buffered: true });
    });
  }
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      posterPainted = true;
      autoFilm();
    })
  );
}
startCampaign();
document.addEventListener('visibilitychange', autoFilm);
function motionPreferenceChanged() {
  filmManualPlay = false;
  autoFilm();
}
reducedQuery.addEventListener('change', motionPreferenceChanged);
dataQuery.addEventListener('change', motionPreferenceChanged);
navigator.connection?.addEventListener?.('change', motionPreferenceChanged);

// Frontend-only stock states for visual review; never advance automatically or claim orders.
const registerStates = [499, 493, 492, 399, 37, 0];
let registerIndex = 0;
function renderDemo() {
  const n = registerStates[registerIndex],
    number = $('#register-number');
  const unit = n === 0 ? 'sold out' : n === 37 ? 'left · low stock' : 'left';
  // Retain unchanged places. Only digits affected by the selected sample move.
  const previous = number.textContent.padStart(3);
  const direction = n < Number(previous) ? '-75%' : '75%';
  number.replaceChildren();
  [...String(n)].forEach((value, index, digits) => {
    const digit = document.createElement('span');
    digit.textContent = value;
    number.append(digit);
    if (value !== previous[3 - digits.length + index] && !reduced()) {
      digit.animate(
        [
          { transform: 'translateY(' + direction + ')', opacity: 0 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 440, easing: 'cubic-bezier(.2,.75,.2,1)' }
      );
    }
  });
  $('#register-unit').textContent = unit;
  const assigned=$('#assigned-count'); if(assigned)assigned.textContent=String(500-n);
  $('.edition-register').classList.toggle('edition-low',n>0&&n<=37);
  $('.edition-register').classList.toggle('edition-sold',n===0);
  $$('[data-nav-count]').forEach(el=>{el.textContent=n;});
  const nav=$('.edition-nav-trigger');if(nav)nav.setAttribute('aria-label','Edition details, demo '+n+' remaining');
  $('#register-fill').style.transform = 'scaleX(' + n / 500 + ')';
  $('.register-progress').setAttribute('aria-valuenow', n);
  const serial = String(500 - n).padStart(3, '0');
  $$('[data-demo-serial]').forEach(el => { el.textContent = serial; });
  $$('[data-serial-caption]').forEach(el => { el.textContent = 'Serial ' + serial + ' / 500'; });
  $('#edition-demo').textContent = n + ' ' + unit + ' · Serial ' + serial;
  $('#register-step').textContent = n ? 'Stock demo ↻' : 'Reset demo ↻';
  $('#demo-next').textContent = n ? 'Next demo ↻' : 'Reset demo ↻';
}
for (const button of [$('#register-step'), $('#demo-next')])
  button.addEventListener('click', () => {
    registerIndex = (registerIndex + 1) % registerStates.length;
    renderDemo();
  });
renderDemo();

// PIN syntax is the only local check. Never send or persist it.
const checkout = dialogs.checkout,
  pin = $('#delivery-pin'),
  estimate = $('#checkout-estimate');
const initialEstimate = estimate.innerHTML;
function deliveryStep(review = false) {
  $$('.checkout-step span').forEach((el, i) => {
    if (i === (review ? 2 : 1)) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  $('#checkout-review').hidden = !review;
}
function resetEstimate() {
  pin.removeAttribute('aria-invalid');
  $('#pin-message').textContent = 'Nothing is sent or saved.';
  if (estimate.innerHTML !== initialEstimate) estimate.innerHTML = initialEstimate;
  $('#checkout-next').hidden = true;
  deliveryStep();
}
function renderCheckoutOrder() {
  $('#checkout-lines').innerHTML = bag
    .map(
      (p) => `<div class="checkout-line">
   <img src="${p.photos[0].src}" alt="">
   <div><b>${p.name}</b><small>Size ${p.size} · Qty ${p.qty}</small></div>
   <span>${money(p.price * p.qty)}</span>
 </div>`
    )
    .join('');
  $('#checkout-totals').innerHTML = totals();
  $('#checkout-bundle').innerHTML=bundleNudge(bag);
  $('#checkout-bundle').hidden=!$('#checkout-bundle').innerHTML;
}
function openCheckout(){
  if(!bag.length)return;
  renderCheckoutOrder();
  pin.value = '';
  resetEstimate();
  showDialog(checkout);
}
$('#delivery-form').addEventListener('submit', (e) => {
  e.preventDefault();
  resetEstimate();
  if (!/^[1-9]\d{5}$/.test(pin.value.trim())) {
    $('#pin-message').textContent = 'Enter six digits. The first must be 1–9.';
    pin.setAttribute('aria-invalid', 'true');
    pin.focus();
    return;
  }
  $('#pin-message').textContent = 'Format valid. Courier coverage has not been checked.';
  estimate.innerHTML =
    '<span>Example dates only</span><strong>Dispatch 20 Jan 2027</strong><strong>Arrival 25–29 Jan 2027</strong><small>3–7 weekdays after dispatch, excluding weekends only. Actual dates depend on dispatch, holidays and courier coverage.</small>';
  $('#checkout-next').hidden = false;
  $('#checkout-next').scrollIntoView({ behavior: scrollMode(), block: 'nearest' });
});
// Editing a checked PIN must clear the estimate immediately without pulling
// the summary up under the shopper's finger. Release the space on close.
const deliveryPanel = $('.checkout-delivery');
pin.addEventListener('input', () => {
  if (!$('#checkout-next').hidden || !$('#checkout-review').hidden) {
    deliveryPanel.style.minHeight = deliveryPanel.offsetHeight + 'px';
  }
  resetEstimate();
});
$('#review-order').addEventListener('click', () => {
  $('#checkout-next').hidden = true;
  deliveryStep(true);
  $('#checkout-review').focus({ preventScroll: true });
  if (matchMedia('(max-width:760px)').matches) estimate.scrollIntoView({ block: 'start', behavior: scrollMode() });
});
$('#return-bag').addEventListener('click', openBag);
checkout.addEventListener('close', () => {
  deliveryPanel.style.minHeight = '';
  pin.value = '';
  resetEstimate();
});

// A direct design link returns to the same B collection and opens the selected tee.
const linkedProduct = new URLSearchParams(location.search).get('product');
if (linkedProduct && productById(linkedProduct)) { requestAnimationFrame(()=>{ $('#collection').scrollIntoView({block:'start',behavior:'instant'}); openProduct(linkedProduct); }); }

if (new URLSearchParams(location.search).get('bag') === '1') requestAnimationFrame(openBag);

// Design B's motion is content-led; content remains visible without JS.
const bReveal = () => {
  if (!document.documentElement.classList.contains('hero-variant-b') || reduced() || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) if(entry.isIntersecting) { entry.target.classList.add('b-in-view'); observer.unobserve(entry.target); }
  },{threshold:.1});
  document.querySelectorAll('.product-card,.edition-story,.pair-feature,.shopping-faq').forEach(el=>observer.observe(el));
};
bReveal();
window.addEventListener('hashchange',bReveal);

window.addEventListener('pageshow', event => {
  if(!event.persisted)return;
  try {
    const stored=JSON.parse(sessionStorage.getItem(CART_KEY)||'[]');
    if(Array.isArray(stored)){bag.splice(0);for(const row of stored){const p=productById(row.id);if(p&&sizes.some(s=>s[0]===row.size)&&Number.isInteger(row.qty)&&row.qty>0&&row.qty<=500)bag.push({...p,size:row.size,qty:row.qty});}renderBag();}
  }catch{}
});

// B campaign choreography: transform-only, one frame per scroll event. The
// poster and film move together. The edition count follows into the header
// only once the original rail is off screen. No scroll trapping.
const heroNode=$('.hero'), mastNode=$('#masthead'), registerNode=$('.edition-register');
let motionFrame=0;
function runBMotion(){
  motionFrame=0;
  const enabled=document.documentElement.classList.contains('hero-variant-b');
  const minimal=reduced();
  if(!enabled){mastNode.classList.remove('edition-pinned');return;}
  const h=Math.max(1,heroNode.offsetHeight);
  const progress=Math.max(0,Math.min(1,scrollY/h));
  const motionProgress=Math.min(1,progress*1.35);
  const compact=innerWidth<=760;
  if(!minimal){
    heroNode.style.setProperty('--film-shift',(motionProgress*(compact?66:110)).toFixed(2)+'px');
    heroNode.style.setProperty('--film-scale',(1+motionProgress*(compact?.065:.09)).toFixed(4));
    heroNode.style.setProperty('--copy-shift',(-motionProgress*(compact?68:116)).toFixed(2)+'px');
  } else {
    heroNode.style.setProperty('--film-shift','0px');heroNode.style.setProperty('--film-scale','1');heroNode.style.setProperty('--copy-shift','0px');
  }
  const pinned=registerNode.getBoundingClientRect().bottom<=mastNode.offsetHeight;
  mastNode.classList.toggle('edition-pinned',pinned);
}
function scheduleBMotion(){if(!motionFrame)motionFrame=requestAnimationFrame(runBMotion)}
window.addEventListener('scroll',scheduleBMotion,{passive:true});
window.addEventListener('resize',scheduleBMotion,{passive:true});
window.addEventListener('hashchange',scheduleBMotion);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',scheduleBMotion);
scheduleBMotion();
