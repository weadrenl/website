import { CLOSED_BADGE } from './store';

export const SITE = {
  name: 'ADRENL',
  url: 'https://adrenl.com', // the address the site is served from (www.adrenl.com redirects here)
  /**
   * TODO(owner): the preorder state and date. Whether preorder is open comes from the shop backend (CHECKOUT_OPEN); while it is
   * closed the site says "Opens <dropLabel>". Change these three together.
   */
  dropISO: '2027-01-15T00:00:00+05:30',
  dropLabel: '15 January 2027',
  dropShort: '15 Jan',
  currency: 'INR',
};

/** The business behind the brand. Must match the legal documents (PAN, GST, Razorpay and Zoho Payments profiles). */
export const BUSINESS = {
  legalName: 'ADRENL LLP',
  type: 'limited liability partnership',
  street: 'Anandi Bhavan, Dixit Colony, Kosa Nagar',
  city: 'Bhilai',
  district: 'Durg',
  state: 'Chhattisgarh',
  pin: '490020',
  phone: '600-009-5353',
  tel: '+916000095353',
  /** The WhatsApp chat button on every page opens a chat with this number (digits only, with 91). Empty hides the button. */
  whatsapp: '916000095353',
};

/** A wa.me link that opens WhatsApp with this message typed in, ready to send. */
export function waLink(text: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
}
/**
 * The trial room: the live video try-on, served from the GPU server at `url` (backend/, `deploy/aws.sh`). It is open only
 * while that server is on and set to public (`LIVE_PUBLIC=1`); /try asks it from the browser and says open or closed.
 * try.adrenl.com must point at the server's address of that boot (it changes every boot; `deploy/aws.sh start` says what to set).
 * `hours`: when it opens, in plain words ('Fridays to Sundays, 7 to 9 pm'); empty says "set hours while we test it".
 * `privacy`: shown under "Your video". The founder confirms it before the page is linked: the server keeps recent try-ons.
 */
export const TRYON = {
  url: 'https://try.adrenl.com',
  hours: '',
  inShop: true, // the "Try it on, live" link under each tee in the shop
  privacy: [
    'Your camera video goes to our trial-room server, which dresses it and sends it back. Nothing is shown to anyone else.',
    'While we test the trial room, recent try-ons are kept for a short time so we can make it better, and are never published.',
  ],
};

export const POLICIES: [string, string][] = [
  ['/shipping', 'Shipping'], ['/refunds', 'Refunds'], ['/privacy', 'Privacy'], ['/terms', 'Terms'],
];

/**
 * Hero films, one per route. Each visit plays the next one in turn (the choice is remembered in the browser).
 * `mobile` is a portrait (9:16) cut for phones, `desktop` a landscape (16:9) cut. Make new ones with
 * scripts/prep-film.sh. Leave the list empty and the hero shows the drawn dawn-ridge scene instead.
 */
/**
 * Each film has a landscape (16:9) and a portrait (9:16) cut (H.264, plays everywhere), plus a WebP still of its
 * first frame that shows from the very first paint.
 * `credit` is for our records only; Pexels does not require attribution, so it is not shown on the site.
 */
export type Cut = { video: string; still: string };
export type Film = { id: string; route: number; land: Cut; port: Cut; credit: string };
const cut = (name: string): Cut => ({ video: `/video/${name}.mp4`, still: `/video/${name}.webp` });
const film = (id: string, route: number, credit: string): Film => ({ id, route, credit, land: cut(`${id}-16x9`), port: cut(`${id}-9x16`) });
export const HERO_FILMS: Film[] = [
  // One film only (founder's call, 2026-12-06): the hiker on the ridge. Pexels video 35655934, free for commercial use.
  film('hiker2', 0, 'Pexels 35655934'),
];

/** Brand copy: the owner's copy deck (2026-12-05, round 2). Nothing else is written on the shop pages. */
export const COPY = {
  story: { lines: ['Cold starts.', 'Wrong turns.', 'One more hill.'] },
  live: { badge: process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? 'Preorder open' : CLOSED_BADGE },
  /** The drop strip under the offers: three icon items, no paragraphs. */
  /** The dark line under the hero (after the drop's name): what every tee is. */
  spec: ['240 GSM French terry', 'Oversized fit', 'Front + back print', 'Made for the long way'],
  strip: process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? ['Preorder open', 'Ships in 3 to 7 working days'] : [CLOSED_BADGE],
};

/**
 * The first three designs (RIDGE, GARUD, MARCOS), kept for the design lab. RIDGE also has its own page from lib/designs.ts;
 * GARUD and MARCOS were early demo designs and are not sold.
 */
export type ViewKey = 'back' | 'front' | 'side';
export type Shot = { key: ViewKey; label: string; cut: string; png: string };

export type Design = {
  id: 'ridge' | 'garud' | 'marcos';
  roman: string;
  name: string;
  field: string;
  colour: string;
  swatch: string;
  line: string;
  story: string;
  print: string;
  coords: string;
  alt: string;
  /** Section tint while this route is on screen. */
  paper: string;
  tint: string;
  /** Back first: the back print is what tells the three apart. */
  shots: Shot[];
  flat: string;
  art: { file: string; ink: string; w: number; h: number };
};

const shots = (id: string): Shot[] =>
  (['back', 'front', 'side'] as ViewKey[]).map((k) => ({
    key: k, label: k[0].toUpperCase() + k.slice(1), cut: `${id}-${k}-model.webp`, png: `${id}-${k}-model.png`,
  }));

export const EARLY_DESIGNS: Design[] = [
  {
    id: 'ridge', roman: 'I', name: 'RIDGE', field: 'High altitude', colour: 'Black', swatch: '#1d1d1d',
    line: 'The climb stays with you.',
    story: 'A contour line is a quiet record of effort. Every turn is another stretch of trail, another view earned on foot. RIDGE puts the mountain on your back.',
    print: 'Layered mountain contours',
    coords: '32.2396° N, 77.1887° E', alt: '3,450 m',
    paper: '#f2eee6', tint: '#1a1713',
    shots: shots('ridge'), flat: 'ridge-flat.jpg',
    art: { file: 'ridge-art.webp', ink: 'ridge-art-ink.webp', w: 600, h: 230 },
  },
  {
    id: 'garud', roman: 'II', name: 'GARUD', field: 'Open sky', colour: 'Black', swatch: '#1d1d1d',
    line: 'Take the open road.',
    story: 'An eagle with its wings thrown wide, drawn as freedom rather than rank. GARUD is the energy of a long ride: the next bend, the empty stretch, a sky that keeps getting bigger.',
    print: 'Mythic eagle with sun rays',
    coords: '34.1526° N, 77.5771° E', alt: '3,500 m',
    paper: '#f1e9de', tint: '#a4472a',
    shots: shots('garud'), flat: 'garud-flat.jpg',
    art: { file: 'garud-art.webp', ink: 'garud-art-ink.webp', w: 560, h: 490 },
  },
  {
    id: 'marcos', roman: 'III', name: 'MARCOS', field: 'Coast and current', colour: 'Deep navy', swatch: '#1c2846',
    line: 'Let the route change.',
    story: 'A compass gives you direction. Water reminds you that plans move. MARCOS puts the two together for coast roads, salt air and monsoon detours, in deep navy.',
    print: 'Compass rose over breaking waves',
    coords: '15.2993° N, 74.1240° E', alt: 'Sea level',
    paper: '#e8ebec', tint: '#1f3a63',
    shots: shots('marcos'), flat: 'marcos-flat.jpg',
    art: { file: 'marcos-art.webp', ink: 'marcos-art-ink.webp', w: 580, h: 360 },
  },
];

export type Quote = { text: string; name: string; context?: string };
// Real words only. Add a quote here once the person has said yes to it being published. The section stays hidden while this is empty.
export const QUOTES: Quote[] = [];
