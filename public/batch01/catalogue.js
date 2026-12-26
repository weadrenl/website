'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)], reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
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


const byId=id=>products.find(p=>p.id===id);
const syncFilter=filter=>{let count=0;$$('.product-card').forEach(card=>{const show=filter==='All'||byId(card.dataset.id).tier===filter;card.hidden=!show;if(show)count++});$$('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));$('#filter-status').textContent=count+' designs shown'};
$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>syncFilter(b.dataset.filter)));
const step=(card,delta)=>{const p=byId(card.dataset.product);const i=(Number(card.dataset.cardImage||0)+delta+p.photos.length)%p.photos.length;const ph=p.photos[i],img=card.querySelector('.primary');img.src=ph.src;img.alt=p.name+': '+ph.label;img.classList.toggle('is-flat',!!ph.flat);img.classList.toggle('is-artfocus',!!ph.detail);card.dataset.cardImage=i;card.classList.add('manual-frame');card.closest('.product-card').querySelector('.card-next span').textContent=(i+1)+' / '+p.photos.length};
$$('.product-media').forEach(card=>{card.addEventListener('pointerenter',e=>{if(e.pointerType==='touch')return;const img=card.querySelector('.secondary');if(!img.src)img.src=img.dataset.src;if(img.complete&&img.naturalWidth)card.classList.add('secondary-ready');else img.addEventListener('load',()=>card.classList.add('secondary-ready'),{once:true})});let x=0,y=0,swiped=false;card.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY;swiped=false},{passive:true});card.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)){step(card,dx<0?1:-1);swiped=true}},{passive:true});card.addEventListener('click',e=>{if(swiped){e.preventDefault();swiped=false}})});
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
  inlineFilm.dataset.src = portrait.matches ? '/img/revamp-preview/edition/mobile-campaign-clean-loop.mp4' : '/img/revamp-preview/edition/desktop-campaign-clean-loop.mp4';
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

const registerStates = [499, 493, 492, 399, 37, 0];
let registerIndex = 0;
function renderDemo() {
  const n = registerStates[registerIndex],
    number = $('#register-number');
  const unit = n === 0 ? 'left (example)' : 'left';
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
  const nav=$('.edition-nav-trigger');if(nav)nav.setAttribute('aria-label','Edition details, illustrative '+n+' remaining');
  $('#register-fill').style.transform = 'scaleX(' + n / 500 + ')';
  $('.register-progress').setAttribute('aria-valuenow', n);
  const serial = String(500 - n).padStart(3, '0');
  $$('[data-demo-serial]').forEach(el => { el.textContent = serial; });
  $$('[data-serial-caption]').forEach(el => { el.textContent = 'Serial ' + serial + ' / 500'; });
  $('#edition-demo').textContent = n + ' ' + unit + ' · Serial ' + serial;
  $('#register-step').textContent = n ? 'Illustrative stock ↻' : 'Reset illustration ↻';
  $('#demo-next').textContent = n ? 'Next illustration ↻' : 'Reset illustration ↻';
}
for (const button of [$('#register-step'), $('#demo-next')])
  button.addEventListener('click', () => {
    registerIndex = (registerIndex + 1) % registerStates.length;
    renderDemo();
  });
renderDemo();

// PIN syntax is the only local check. Never send or persist it.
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
