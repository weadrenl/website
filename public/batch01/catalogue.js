'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// The cards arrive in the HTML, rendered from the shop backend (lib/batch01). Nothing here holds a price.
const syncFilter=filter=>{let count=0;$$('.product-card').forEach(card=>{const show=filter==='All'||card.dataset.tier===filter;card.hidden=!show;if(show)count++});$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));$('#filter-status').textContent=count+' designs shown'};
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>syncFilter(b.dataset.filter)));
// The other pictures of a design are looked up the first time someone steps through its card, once per design.
const galleries=new Map();
const gallery=(id,v)=>{if(!galleries.has(id))galleries.set(id,fetch('/b01/frames/'+id+(v?'?v='+v:'')).then(r=>{if(!r.ok)throw Error(r.status);return r.json()}).catch(e=>{galleries.delete(id);throw e}));return galleries.get(id)};
// Loads a picture out of sight before it is shown, at the width this screen needs.
const load=(f,sizes)=>{const i=new Image();if(f.srcset){i.sizes=sizes;i.srcset=f.srcset}i.src=f.src;return i.decode()};
const show=(img,f,sizes)=>{img.sizes=f.srcset?sizes:'';img.srcset=f.srcset||'';img.src=f.src;img.alt=f.alt};
const steps=new WeakMap(); // the picture each card is on its way to, so quick taps count and only the last one lands
const step=async(card,delta)=>{
 let frames;try{frames=await gallery(card.dataset.product,card.dataset.media)}catch{return}
 const n=frames.length,i=((steps.get(card)?.i??Number(card.dataset.cardImage||0))+delta+n)%n,ticket={i};steps.set(card,ticket);
 const f=frames[i],img=card.querySelector('.primary'),sizes=img.sizes||'46vw';let ok=true;
 try{await load(f,sizes)}catch{ok=false}
 if(steps.get(card)!==ticket)return;steps.set(card,null);
 if(!ok)return; // it did not arrive: the picture that is there stays
 card.classList.add('manual-frame');show(img,f,sizes);img.classList.toggle('is-flat',f.view==='flat');img.classList.toggle('is-artfocus',f.view==='detail');
 // First pair mirrors the existing detail -> flat settle motion without a bounce.
 img.classList.toggle('early-zoom',i===1&&f.view==='worn');card.dataset.cardImage=i;
 card.closest('.product-card').querySelector('.card-next span').textContent=(i+1)+' / '+n
};
// A cover that does not arrive: ask for the plain address once.
$$('.product-media .primary').forEach(img=>{const retry=()=>{if(!img.srcset)return;img.srcset='';img.src=img.dataset.src+'?r=1'};img.addEventListener('error',retry,{once:true});if(img.complete&&!img.naturalWidth&&img.currentSrc)retry()});
$$('.product-media').forEach(card=>{card.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;const img=card.querySelector('.secondary');if(!img.src){img.srcset=img.dataset.srcset||'';img.src=img.dataset.src}if(img.complete&&img.naturalWidth)card.classList.add('secondary-ready');else img.addEventListener('load',()=>card.classList.add('secondary-ready'),{once:true})});let x=0,y=0,swiped=false;card.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;swiped=false},{passive:true});card.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){step(card,dx<0?1:-1);swiped=true}},{passive:true});card.addEventListener('click',e=>{if(swiped){e.preventDefault();swiped=false}})});
$$('[data-card-next]').forEach(b=>b.addEventListener('click',()=>step(b.closest('.media-shell').querySelector('.product-media'),1)));
const ed=$('#edition-dialog');$$('[data-edition]').forEach(b=>b.addEventListener('click',()=>{if(!ed.open){ed.showModal();autoFilm()}}));ed.querySelector('[data-close]').addEventListener('click',()=>ed.close());ed.addEventListener('close',()=>autoFilm());
const navUpdate=()=>$('#masthead').classList.toggle('scrolled',scrollY>10);
addEventListener('scroll',navUpdate,{passive:true});navUpdate();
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

// One real launch date for all visitors. No inventory simulation and no automatic checkout opening.
const launchAt=Date.parse('2027-01-15T13:00:00+05:30');
const countdown=$('#launch-countdown');
function tickLaunch(){
 const left=Math.max(0,Math.ceil((launchAt-Date.now())/1000));
 if(!left){countdown.hidden=true;$('#launch-ended').hidden=false;return;}
 const v={days:Math.floor(left/86400),hours:Math.floor(left/3600)%24,minutes:Math.floor(left/60)%60,seconds:left%60};
 for(const [key,value] of Object.entries(v)){$('[data-countdown="'+key+'"]').textContent=String(value).padStart(2,'0')}
 setTimeout(tickLaunch,1000-(Date.now()%1000)+20);
}
tickLaunch();
const bReveal = () => {
  if (!document.documentElement.classList.contains('hero-variant-b') || reduced() || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) if(entry.isIntersecting) { entry.target.classList.add('b-in-view'); observer.unobserve(entry.target); }
  },{threshold:.1});
  document.querySelectorAll('.product-card,.edition-story,.pair-feature,.shopping-faq').forEach(el=>observer.observe(el));
};
bReveal();
window.addEventListener('hashchange',bReveal);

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
  mastNode.classList.remove('edition-pinned');
}
function scheduleBMotion(){if(!motionFrame)motionFrame=requestAnimationFrame(runBMotion)}
window.addEventListener('scroll',scheduleBMotion,{passive:true});
window.addEventListener('resize',scheduleBMotion,{passive:true});
window.addEventListener('hashchange',scheduleBMotion);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',scheduleBMotion);
scheduleBMotion();
