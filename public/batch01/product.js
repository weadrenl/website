'use strict';
const article=document.querySelector('article[data-product-id]');
const qs=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)];
const share=qs('#product-share'),shareStatus=qs('#share-status'),shareFallback=qs('#share-copy-fallback');
if(share)share.addEventListener('click',async()=>{
 const url=share.dataset.shareUrl,title=article.querySelector('h1').textContent+' · ADRENL';
 shareStatus.textContent='';shareFallback.hidden=true;
 if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare({url,title}))){
  try{await navigator.share({url,title});return}catch(e){if(e.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);shareStatus.textContent='Link copied';}
 catch{shareFallback.hidden=false;shareFallback.focus();shareFallback.select();shareStatus.textContent='Copy this link';}
});

let selected='', index=0;
const thumbs=all('[data-photo]'), dots=all('[data-photo-dot]'), img=qs('#main-photo');
// Measurements from the size table on this page, which the shop backend filled in.
const measurements=Object.fromEntries(all('#product-size-guide tbody tr').map(r=>{const [size,chest,length]=[...r.children].map(c=>c.textContent);return [size,[Number(chest)/2,Number(chest),Number(length)]]}));
const load=t=>{const i=new Image();if(t.dataset.srcset){i.sizes=t.dataset.sizes;i.srcset=t.dataset.srcset}i.src=t.dataset.src;return i.decode()};
// The photo on either side of this one, once it is on screen. The rest wait until someone gets near them.
const near=()=>{if(navigator.connection?.saveData||thumbs.length<2)return;for(const d of [1,-1])load(thumbs[(index+d+thumbs.length)%thumbs.length]).catch(()=>{})};
// The first photo does not arrive: ask for its plain address once.
const retry=()=>{if(!img.srcset)return;img.srcset='';img.src=thumbs[0].dataset.src+'?r=1'};
img.addEventListener('error',retry,{once:true});
if(!img.complete)img.addEventListener('load',near,{once:true});else if(img.naturalWidth)near();else retry();
let photoRequest=0;
async function showPhoto(i){
 index=(i+thumbs.length)%thumbs.length;const t=thumbs[index],request=++photoRequest;
 try{await load(t)}catch{return} // it did not arrive: the photo that is there stays
 if(request!==photoRequest)return;
 img.sizes=t.dataset.sizes||'';img.srcset=t.dataset.srcset||'';img.src=t.dataset.src;img.dataset.mode=t.dataset.mode;img.classList.toggle('early-zoom',index===1&&t.dataset.mode==='worn');
 img.alt=article.querySelector('h1').textContent+': '+t.dataset.label;qs('#photo-count').textContent=(index+1)+' / '+thumbs.length+' · '+t.dataset.label;
 const caution=qs('#mobile-concept-caution');if(caution){caution.hidden=!/not print proof/i.test(t.dataset.label);caution.textContent=/print size approximate/i.test(t.dataset.label)?'Print size approximate · not a print proof.':/linework approximate/i.test(t.dataset.label)?'Linework approximate · not a print proof.':'Concept imagery · not a print proof.';}
 thumbs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));dots.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)));near()
}
thumbs.forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.photo))));
dots.forEach(b=>b.addEventListener('click',()=>showPhoto(Number(b.dataset.photoDot))));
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
