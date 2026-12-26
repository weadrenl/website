'use strict';
const article=document.querySelector('article[data-product-id]');
const id=article.dataset.productId, price=Number(article.dataset.productPrice);
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
let selected='', index=0;
const thumbs=all('[data-photo]'), img=qs('#main-photo');
const measurements={'S':[20,40,27.5],'M':[21,42,28],'L':[22,44,28.5],'XL':[23,46,29],'2XL':[24,48,29.5]};
function showPhoto(i){index=(i+thumbs.length)%thumbs.length;const t=thumbs[index];img.src=t.dataset.src;img.dataset.mode=t.dataset.mode;if(!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{opacity:.64},{opacity:1}],{duration:240,easing:'ease-out'});img.alt=article.querySelector('h1').textContent+': '+t.dataset.label;qs('#photo-count').textContent=(index+1)+' / '+thumbs.length+' · '+t.dataset.label;thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))}
thumbs.forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.photo))));
qs('.photo-prev').addEventListener('click',()=>showPhoto(index-1));qs('.photo-next').addEventListener('click',()=>showPhoto(index+1));
let x,y;qs('.product-stage').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});qs('.product-stage').addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-x)>45&&Math.abs(e.changedTouches[0].clientX-x)>Math.abs(e.changedTouches[0].clientY-y))showPhoto(index+(e.changedTouches[0].clientX<x?1:-1))},{passive:true});
qs('#size-guide-button').addEventListener('click',()=>{const d=qs('#product-size-guide');d.open=true;d.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
all('[data-size]').forEach(btn=>btn.addEventListener('click',()=>{selected=btn.dataset.size;all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));const m=measurements[selected];qs('#size-message').textContent=selected+' · Flat '+m[0]+'″ · Chest '+m[1]+'″ · Length '+m[2]+'″';}));
