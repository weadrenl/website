'use strict';
// The bag drawer on the home page, only in a build with the store open. The bag (design, size, quantity) lives in this browser under the
// same key /checkout reads. Every price, saving and total comes from the shop backend's POST /quote: nothing is added up here.
(() => {
  const API = document.currentScript.dataset.api, KEY = 'adrenl-bag', MAX = 10;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (n) => '₹' + Number(n).toLocaleString('en-IN');
  const SIZES = [['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL'], ['XXL', '2XL']];
  const dialog = $('#bag-dialog');
  let quote = null, state = 'idle', turn = 0;

  const read = () => {
    try { const r = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(r) ? r.filter((x) => x && typeof x.id === 'string' && SIZES.some(([s]) => s === x.size) && Number.isInteger(x.qty) && x.qty > 0) : []; } catch { return []; }
  };
  const write = (b) => { try { localStorage.setItem(KEY, JSON.stringify(b)); return true; } catch { return false; } };
  const count = (b) => b.reduce((n, x) => n + x.qty, 0);
  const say = (t) => { $('#bag-status').textContent = t; };

  function counts() {
    const n = count(read());
    $('.bag-count').textContent = n; $('#drawer-count').textContent = '(' + n + ')';
    $('[data-bag]').setAttribute('aria-label', 'Open shopping bag, ' + n + (n === 1 ? ' item' : ' items'));
  }

  async function price() {
    const mine = ++turn, bag = read();
    counts();
    if (!bag.length) { quote = null; state = 'idle'; return render(); }
    state = 'loading'; render();
    let next = null, why = 'We could not price your bag just now. Check your connection and try again.';
    try {
      const r = await fetch(API + '/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ items: bag.map(({ id, size, qty }) => ({ id, size, qty })) }) });
      const j = await r.json();
      if (r.ok) next = j; else why = j.error || why;
    } catch { /* offline: `why` says so */ }
    if (mine !== turn) return; // a newer change is already on its way
    quote = next; state = next ? 'ready' : why; render();
  }

  function render() {
    const bag = read(), box = $('#bag-content'), sum = $('#bag-summary'), more = $('#bag-suggestion');
    dialog.setAttribute('aria-busy', String(state === 'loading'));
    if (!bag.length) {
      box.innerHTML = '<p class="empty-bag" role="listitem">Your bag is empty.</p>'; more.hidden = true; more.innerHTML = '';
      sum.innerHTML = '<button type="button" class="primary-action" data-bag-close>Explore the collection</button>';
      return;
    }
    if (state !== 'ready' && state !== 'loading') { // refused or offline: show what is in the bag and why there is no total
      box.innerHTML = bag.map((x, i) => `<div class="bag-item" role="listitem"><div><h3>${esc(x.name || x.id)}</h3><span>Size ${esc(SIZES.find(([s]) => s === x.size)[1])} · Qty ${x.qty}</span></div><div class="line-total"><button class="under" type="button" data-remove="${i}">Remove</button></div></div>`).join('');
      more.hidden = true; sum.innerHTML = `<p role="alert">${esc(state)}</p><button type="button" class="primary-action" data-retry>Try again</button>`;
      return;
    }
    if (!quote) { box.innerHTML = '<p class="empty-bag" role="listitem">Pricing your bag…</p>'; more.hidden = true; sum.innerHTML = ''; return; }
    const full = quote.units >= MAX;
    box.innerHTML = quote.items.map((p, i) => {
      const label = esc(p.name + ' size ' + p.sizeLabel);
      return `<div class="bag-item" role="listitem">
   <img src="${esc(p.image)}" alt="">
   <div><h3>${esc(p.name)}</h3><span>Size ${esc(p.sizeLabel)} · ${esc(p.tier)}</span>
    <div class="quantity">
     <button type="button" data-less="${i}" aria-label="Decrease quantity of ${label}" ${p.qty === 1 ? 'disabled' : ''}>−</button>
     <span>Qty ${p.qty}</span><button type="button" data-more="${i}" aria-label="Increase quantity of ${label}" ${full ? 'disabled' : ''}>+</button>
    </div>
   </div>
   <div class="line-total">${money(p.amount)}<button class="under" type="button" data-remove="${i}" aria-label="Remove ${label}">Remove</button></div>
  </div>`;
    }).join('');

    const s = quote.suggest, last = quote.items[quote.items.length - 1].size;
    more.hidden = !s;
    more.innerHTML = s ? `<div class="bundle-nudge"><div class="bundle-nudge-top"><b>${quote.units === 1 ? 'Complete your pair' : 'Complete your trio'}</b><span>${quote.units}/3 selected</span></div><div class="bundle-meter" aria-label="${quote.units} of three tees selected">${[1, 2, 3].map((i) => `<span class="${i <= quote.units ? 'filled' : ''}"></span>`).join('')}</div><div class="bundle-pick"><img src="${esc(s.product.cover.url)}" alt=""><div class="bundle-pick-info"><b>${esc(s.product.name)}</b><small><strong>+${money(s.adds)}</strong> to your total · Save ${money(s.saves)} more</small><div class="bundle-quick"><label><span class="sr-only">Size</span><select data-quick-size aria-label="Size for ${esc(s.product.name)}">${SIZES.map(([v, l]) => `<option value="${v}"${v === last ? ' selected' : ''}>Size ${l}</option>`).join('')}</select></label><button type="button" data-quick-add="${esc(s.product.id)}" aria-label="Add ${esc(s.product.name)} to bag"><span aria-hidden="true">+</span></button></div></div></div><button type="button" class="under" data-bag-close>Choose a different tee <svg class="inline-arrow" width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false"><path d="M4 12L12 4M5 4h7v7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>` : '';

    const why = quote.enough === false ? (quote.availability.remaining ? `Only ${quote.availability.remaining} left in this run. Lower a quantity to check out.` : 'Batch 01 is sold out.') : !quote.ordersOpen ? 'Checkout is not open yet. Your bag is saved on this device.' : '';
    sum.innerHTML = `<div class="bag-total-row"><span>Items</span><span>${money(quote.subtotal)}</span></div>
  ${quote.savings.map((x) => `<div class="bag-total-row bag-saving"><span>${esc(x.label)} saving</span><span>−${money(x.amount)}</span></div>`).join('')}
  <div class="bag-total-row"><span>Delivery</span><span>${quote.shipping ? money(quote.shipping) : 'Free'}</span></div>
  <div class="bag-total-row bag-total"><span>Total</span><strong>${money(quote.total)}</strong></div>
  <p>${why ? esc(why) : 'Usually 3–7 working days after dispatch. Your PIN code is checked at checkout.'}</p>
  <button type="button" class="primary-action" data-checkout ${why ? 'disabled' : ''}>Checkout · ${money(quote.total)}</button>
  <button type="button" class="under" data-bag-close>Continue shopping</button>`;
  }

  function change(p, d) { // p: a line of the quote; d: +1, -1 or 0 to remove
    const bag = read(), x = bag.find((b) => b.id === p.id && b.size === p.size);
    if (!x) return price();
    const next = d ? bag.map((b) => (b === x ? { ...b, qty: Math.max(1, b.qty + d) } : b)) : bag.filter((b) => b !== x);
    if (count(next) > MAX) return say('One order holds up to ' + MAX + ' tees.');
    write(next); say((p.name || p.id) + (d ? ' quantity ' + (x.qty + d) : ' removed'));
    price().then(() => { if (!dialog.contains(document.activeElement)) (dialog.querySelector('[data-more]:enabled') || dialog.querySelector('[data-bag-close]')).focus(); });
  }
  function open() { if (!dialog.open) dialog.showModal(); price(); }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('button'); if (!el) return;
    if (el.matches('[data-bag]')) open();
    else if (el.matches('[data-bag-close]')) dialog.close();
    else if (el.matches('[data-retry]')) price();
    else if (el.matches('[data-checkout]')) location.assign('/checkout');
    else if (el.matches('[data-less]')) change(quote.items[el.dataset.less], -1);
    else if (el.matches('[data-more]')) change(quote.items[el.dataset.more], 1);
    else if (el.matches('[data-remove]')) change((state === 'ready' || state === 'loading' ? quote.items : read())[el.dataset.remove], 0);
    else if (el.matches('[data-quick-add]')) {
      const size = dialog.querySelector('[data-quick-size]').value, p = quote.suggest.product, bag = read(), x = bag.find((b) => b.id === p.id && b.size === size);
      write(x ? bag.map((b) => (b === x ? { ...b, qty: b.qty + 1 } : b)) : [...bag, { key: p.id + ':' + size, id: p.id, size, name: p.name, qty: 1 }]);
      say(p.name + ' added'); price();
    }
  });
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  addEventListener('storage', (e) => { if (e.key === KEY) dialog.open ? price() : counts(); });
  addEventListener('pageshow', counts);
  counts();
  if (['1', 'open'].includes(new URLSearchParams(location.search).get('bag'))) open();
})();
