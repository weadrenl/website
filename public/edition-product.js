'use strict';
const article=document.querySelector('article[data-product-id]');
const id=article.dataset.productId, price=Number(article.dataset.productPrice);
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const key='adrenl-batch01-preview-cart-v1';
let selected='', index=0;
const thumbs=all('[data-photo]'), img=qs('#main-photo');
const measurements={'S':[20,40,27.5],'M':[21,42,28],'L':[22,44,28.5],'XL':[23,46,29],'2XL':[24,48,29.5]};
function readBag(){try{let rows=JSON.parse(sessionStorage.getItem(key)||'[]');return Array.isArray(rows)?rows.filter(r=>r&&typeof r.id==='string'&&measurements[r.size]&&Number.isInteger(r.qty)&&r.qty>0&&r.qty<=500):[]}catch{return[]}}
function updateBagCount(){const n=readBag().reduce((s,r)=>s+r.qty,0);qs('#product-bag-count').textContent=n;qs('#header-bag-count').textContent=n;}
function showPhoto(i){index=(i+thumbs.length)%thumbs.length;const t=thumbs[index];img.src=t.dataset.src;img.dataset.mode=t.dataset.mode;if(!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{opacity:.64},{opacity:1}],{duration:240,easing:'ease-out'});img.alt=article.querySelector('h1').textContent+': '+t.dataset.label;qs('#photo-count').textContent=(index+1)+' / '+thumbs.length+' · '+t.dataset.label;thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))}
thumbs.forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.photo))));
qs('.photo-prev').addEventListener('click',()=>showPhoto(index-1));qs('.photo-next').addEventListener('click',()=>showPhoto(index+1));
let x,y;qs('.product-stage').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});qs('.product-stage').addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-x)>45&&Math.abs(e.changedTouches[0].clientX-x)>Math.abs(e.changedTouches[0].clientY-y))showPhoto(index+(e.changedTouches[0].clientX<x?1:-1))},{passive:true});
qs('#size-guide-button').addEventListener('click',()=>{const d=qs('#product-size-guide');d.open=true;d.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
all('[data-size]').forEach(btn=>btn.addEventListener('click',()=>{selected=btn.dataset.size;all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));const m=measurements[selected];qs('#size-message').textContent=selected+' · Flat '+m[0]+'″ · Chest '+m[1]+'″ · Length '+m[2]+'″';qs('#product-add').disabled=false;qs('#product-add').textContent='Add to bag · ₹'+price.toLocaleString('en-IN');qs('#product-bag-status').textContent=''}));
qs('#product-add').addEventListener('click',()=>{if(!selected)return;const bag=readBag();const row=bag.find(r=>r.id===id&&r.size===selected);if(row){if(row.qty>=500){qs('#product-bag-status').textContent='Preview quantity limit reached.';return}row.qty++}else bag.push({id,size:selected,qty:1});try{sessionStorage.setItem(key,JSON.stringify(bag));qs('#product-bag-status').textContent='Added to your bag · '+selected;updateBagCount();qs('#product-add').textContent='Added ✓ · Add another';}catch{qs('#product-bag-status').textContent='Your browser blocked local bag storage.'}});
updateBagCount();
