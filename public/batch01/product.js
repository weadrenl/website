'use strict';
const article=document.querySelector('article[data-product-id]');
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
let selected='', index=0;
const thumbs=all('[data-photo]'), img=qs('#main-photo');
// Measurements from the size table on this page, which the shop backend filled in.
const measurements=Object.fromEntries(all('#product-size-guide tbody tr').map(r=>{const [size,chest,length]=[...r.children].map(c=>c.textContent);return [size,[Number(chest)/2,Number(chest),Number(length)]]}));
function showPhoto(i){index=(i+thumbs.length)%thumbs.length;const t=thumbs[index];img.src=t.dataset.src;img.dataset.mode=t.dataset.mode;if(!matchMedia('(prefers-reduced-motion: reduce)').matches) img.animate([{opacity:.64},{opacity:1}],{duration:240,easing:'ease-out'});img.alt=article.querySelector('h1').textContent+': '+t.dataset.label;qs('#photo-count').textContent=(index+1)+' / '+thumbs.length+' · '+t.dataset.label;thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))}
thumbs.forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.photo))));
qs('.photo-prev').addEventListener('click',()=>showPhoto(index-1));qs('.photo-next').addEventListener('click',()=>showPhoto(index+1));
let x,y;qs('.product-stage').addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});qs('.product-stage').addEventListener('touchend',e=>{if(Math.abs(e.changedTouches[0].clientX-x)>45&&Math.abs(e.changedTouches[0].clientX-x)>Math.abs(e.changedTouches[0].clientY-y))showPhoto(index+(e.changedTouches[0].clientX<x?1:-1))},{passive:true});
qs('#size-guide-button').addEventListener('click',()=>{const d=qs('#product-size-guide');d.open=true;d.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})});
all('[data-size]').forEach(btn=>btn.addEventListener('click',()=>{selected=btn.dataset.size;all('[data-size]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));const m=measurements[selected];qs('#size-message').textContent=selected+' · Flat '+m[0]+'″ · Chest '+m[1]+'″ · Length '+m[2]+'″';}));
// Add to bag: only in a build with the store open (the button is not in the page otherwise). Same storage as the bag drawer and /checkout; 2XL is stored as XXL.
const add=qs('#product-add');
if(add){
  const KEY='adrenl-bag',MAX=10,id=article.dataset.productId,name=article.querySelector('h1').textContent,status=qs('#product-bag-status');
  const code=s=>s==='2XL'?'XXL':s,read=()=>{try{const r=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(r)?r.filter(x=>x&&typeof x.id==='string'&&Number.isInteger(x.qty)&&x.qty>0):[]}catch{return[]}};
  const count=b=>b.reduce((n,x)=>n+x.qty,0),show=()=>{const n=count(read());qs('#product-bag-count').textContent=n;qs('#header-bag-count').textContent=n};
  all('[data-size]').forEach(b=>b.addEventListener('click',()=>{add.disabled=false;add.textContent='Add to bag · ₹'+Number(article.dataset.productPrice).toLocaleString('en-IN');status.textContent=''}));
  add.addEventListener('click',()=>{const bag=read(),size=code(selected);if(!selected)return;if(count(bag)>=MAX){status.textContent='One order holds up to '+MAX+' tees.';return}const row=bag.find(x=>x.id===id&&x.size===size);if(row)row.qty++;else bag.push({key:id+':'+size,id,size,name,qty:1});try{localStorage.setItem(KEY,JSON.stringify(bag));status.textContent='Added to your bag · '+selected;add.textContent='Added ✓ · Add another';show()}catch{status.textContent='Your browser blocked bag storage.'}});
  addEventListener('storage',show);addEventListener('pageshow',show);show();
}
