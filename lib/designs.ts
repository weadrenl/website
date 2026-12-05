/**
 * The tees, in one place. The home lineup, the product pages (/tees/<slug>), the bag and the design lab all read from here.
 * Prices here are the site's proposal; when the shop backend (pay.adrenl.com) sells a tee, its price wins, because that is the
 * price checkout charges (lib/catalog.ts `shopProducts`).
 *
 * Owner decisions still open are marked TODO(owner) and collected in README.md, "Open items".
 */

/** TODO(owner): "Batch 01" or "Mountain release 4". One word change here renames the drop everywhere. */
export const DROP_LABEL = 'Batch 01';

/**
 * TODO(owner): turn this off the day photos of the finished tee go in. While it is on, one line under each gallery says the
 * pictures are design previews.
 */
export const DESIGN_PREVIEW = true;
export const PREVIEW_NOTE = 'These pictures are design previews. Photos of the finished tee replace them once the sample is made.';

/** TODO(owner): proposed care copy, confirm before launch. */
export const CARE_COPY = 'Wash cold, inside out. Hang dry or tumble low. Do not iron the print or the emboss. Do not bleach.';

/** Size codes as the shop backend stores them, and the label people see. */
export const SIZES = ['S', 'M', 'L', 'XL', 'XXL'] as const;
export const sizeLabel = (s: string) => (s === 'XXL' ? '2XL' : s);

/** Garment measurements from the supplier chart, laid flat, in inches. Centimetres are inches x 2.54, rounded to 0.1. */
export const SIZE_CHART: { size: string; chest: number; half: number; length: number; shoulder: number }[] = [
  { size: 'S', chest: 40, half: 20, length: 27.5, shoulder: 17.25 },
  { size: 'M', chest: 42, half: 21, length: 28, shoulder: 18 },
  { size: 'L', chest: 44, half: 22, length: 28.5, shoulder: 18.75 },
  { size: 'XL', chest: 46, half: 23, length: 29, shoulder: 19.5 },
  { size: 'XXL', chest: 48, half: 24, length: 29.5, shoulder: 20.25 },
];
export const cm = (inches: number) => (Math.round(inches * 25.4) / 10).toFixed(1);
export const sizeLine = (s: string) => {
  const r = SIZE_CHART.find((x) => x.size === s);
  return r ? `${sizeLabel(s)}: chest ${r.chest} in / ${cm(r.chest)} cm around, length ${r.length} in / ${cm(r.length)} cm` : '';
};

/** The same for every tee in the drop (section 4 of the brief: confirmed facts only). */
export const TEE_FACTS = {
  fabric: 'French terry, 240 GSM, 100% cotton. Heavy for a tee, soft and looped on the inside.',
  fit: 'Oversized, dropped shoulder, boxy. Size up only if you want it bigger than that.',
  front: 'ADRENL, blind embossed. Raised into the fabric, no ink, same black as the tee. 23 cm wide, centred.',
  colour: 'Black.',
};

/** Three lines from the live policy pages. */
export const DELIVERY_LINES = [
  'Ships across India with tracking.',
  'Arrives 3 to 7 working days after dispatch.',
  'One free size exchange within 7 days of delivery.',
];

export type TeeImage = {
  src: string; w: number; h: number; alt: string;
  /** model: a person wearing it (a 1:2 cut-out); detail: a close-up or the print alone. */
  kind: 'model' | 'detail';
  /** Dark tile behind a print made for a black tee. */
  bg?: string;
};

export type Tee = {
  slug: 'summit' | 'molten' | 'icefall' | 'ridge';
  name: string;
  /** Air, Fire or Ice. Null for RIDGE (earlier batch). */
  element: 'Air' | 'Fire' | 'Ice' | null;
  hook: string;
  /** At most two short paragraphs. */
  story: string[];
  frontLine: string;
  /** "[Graphic], full colour, printed with DTF on the back." */
  back: string;
  /** Short description of the back graphic, for alt text and structured data. */
  print: string;
  /** Proposed price in rupees, TODO(owner). The backend's price wins once it sells the tee. */
  price: number;
  status: 'drop' | 'earlier';
  /** Can be added to the bag. TODO(owner): RIDGE is shown for the archive and not sold in this drop. */
  forSale: boolean;
  /** Gallery order: back on model, front on model, front close-up, flat lay, print close-up. Missing shots are left out. */
  images: TeeImage[];
  faq: { q: string; a: string }[];
  /** Product-card tint (the lineup cards). */
  tint: string;
};

const BLACK_TILE = '#151515';

export const TEES: Tee[] = [
  {
    slug: 'summit', name: 'SUMMIT', element: 'Air', hook: 'Above everything.',
    story: [
      'Summit is the air: the sky above the ridge in the set of three.',
      'A dark peak, snow down its ridges, and one star above it. The sky is only a blue glow behind the mountain, fading into the tee, and the black rock is left to the cloth itself, so the print feels like it grows out of the fabric. ADRENL sits across the top of the art. It is the one that carries the name.',
    ],
    frontLine: 'On the front, only ADRENL, raised and pressed into the black.',
    back: 'SUMMIT, a snow peak under a blue sky glow, full colour, printed with DTF on the back.',
    print: 'a snow peak under a blue sky glow with one star and the ADRENL name across the top',
    price: 899, status: 'drop', forSale: true, tint: '#1f3550',
    images: [
      { src: 'lab/summit/back.webp', w: 512, h: 1024, kind: 'model', alt: 'SUMMIT tee, back, on a model: a snow peak under a blue glow' },
      { src: 'lab/summit/front.webp', w: 512, h: 1024, kind: 'model', alt: 'SUMMIT tee, front, on a model: tonal ADRENL on black' },
      { src: 'lab/summit/close.jpg', w: 780, h: 750, kind: 'detail', bg: BLACK_TILE, alt: 'SUMMIT back print up close: the peak, the blue glow and the star' },
      { src: 'lab/summit/back-print.webp', w: 900, h: 1148, kind: 'detail', bg: BLACK_TILE, alt: 'SUMMIT back print on its own, on black' },
    ],
    faq: [
      { q: 'Does the sky print as a solid block?', a: 'No. The blue glow fades into the tee, so there is no hard edge around it.' },
      { q: 'Will the front show from far?', a: 'No. It is tonal, the same black as the tee, so it reads up close and in good light. That is the point.' },
      { q: 'Which size should I pick?', a: 'Lay a tee you like flat, measure across the chest, double it and compare with "chest around" in the size guide. The cut is already oversized.' },
    ],
  },
  {
    slug: 'molten', name: 'MOLTEN', element: 'Fire', hook: 'Row towards it.',
    story: [
      'A volcano opens the night. One man in a small boat keeps rowing, with fire burning red and gold above him and again in the still water below. The dark of the mountain and the lake is the tee’s own black, so only the fire is printed.',
      'In the set, Molten is the fire you row toward, and the boldest print of the three.',
    ],
    frontLine: 'On the front, only ADRENL, raised in the tee’s own black.',
    back: 'MOLTEN, a volcano and a lone boatman, full colour, printed with DTF on the back.',
    print: 'an erupting volcano over a dark lake, a lone man rowing toward it, the fire mirrored in the water',
    price: 1099, status: 'drop', forSale: true, tint: '#5a2414',
    images: [
      { src: 'lab/molten/back.webp', w: 512, h: 1024, kind: 'model', alt: 'MOLTEN tee, back, on a model: a volcano over a lake and a man rowing' },
      { src: 'lab/molten/front.webp', w: 512, h: 1024, kind: 'model', alt: 'MOLTEN tee, front, on a model: tonal ADRENL on black' },
      { src: 'lab/molten/close.jpg', w: 780, h: 750, kind: 'detail', bg: BLACK_TILE, alt: 'MOLTEN back print up close: red and gold fire, the boat and its reflection' },
      { src: 'lab/molten/back-print.webp', w: 856, h: 1200, kind: 'detail', bg: BLACK_TILE, alt: 'MOLTEN back print on its own, on black' },
    ],
    faq: [
      { q: 'Is this the one with the most colour?', a: 'Yes. It is the boldest print of the three.' },
      { q: 'Does it look flat on black?', a: 'The black areas are not printed. The mountain and the lake are the cloth itself, which gives the fire its depth.' },
      { q: 'What is on the front?', a: 'Only ADRENL, raised and pressed into the fabric, with no ink. All the colour is on the back.' },
    ],
  },
  {
    slug: 'icefall', name: 'ICEFALL', element: 'Ice', hook: 'One more pitch.',
    story: [
      'Head torch on, axe in, a wall of ice above and the rope behind you. Icefall is the climb before sunrise, in blue and white on black.',
      'It is the ice of the three, the last pitch before the light comes up.',
    ],
    frontLine: 'On the front, only ADRENL, raised and pressed into the black. Nothing else.',
    back: 'ICEFALL, a climber on a frozen wall, full colour, printed with DTF on the back.',
    print: 'a climber with a head torch on a wall of ice',
    price: 899, status: 'drop', forSale: true, tint: '#23384a',
    // The current front picture and flat lay still show the dropped ice-axe front, so they are left out until a picture of the
    // locked emboss front exists (README, "Open items").
    images: [
      { src: 'lab/icefall/back.webp', w: 512, h: 1024, kind: 'model', alt: 'ICEFALL tee, back, on a model: a climber on a wall of ice' },
      { src: 'lab/icefall/back-print.webp', w: 188, h: 572, kind: 'detail', bg: BLACK_TILE, alt: 'ICEFALL back print on its own, on black: the climber and the ice' },
    ],
    faq: [
      { q: 'What is on the front?', a: 'Only ADRENL, raised and pressed into the fabric, with no ink. The climb is on the back.' },
      { q: 'Is it the same tee as Summit and Molten?', a: 'Yes. Same black 240 GSM French terry, same cut, same emboss on the front. Only the back changes.' },
    ],
  },
  {
    slug: 'ridge', name: 'RIDGE', element: null, hook: 'The climb stays with you.',
    story: [
      'A contour line is a quiet record of effort. Every turn is another stretch of trail, another view earned on foot. RIDGE puts the mountain on your back.',
    ],
    frontLine: 'On the front, the same raised ADRENL as every tee in the set.',
    back: 'RIDGE, a line drawing of mountain ridges, printed with DTF on the back.',
    print: 'a line drawing of mountain ridges with the word RIDGE under it',
    price: 799, status: 'earlier', forSale: false, tint: '#1a1713',
    // The lab's RIDGE front shows a printed logo and the old flat lay a chest print, so neither is shown here.
    images: [
      { src: 'lab/ridge/back.webp', w: 512, h: 1024, kind: 'model', alt: 'RIDGE tee, back, on a model: a line drawing of mountain ridges' },
      { src: 'ridge-art.webp', w: 600, h: 230, kind: 'detail', bg: BLACK_TILE, alt: 'RIDGE back print on its own: mountain ridges in fine lines' },
    ],
    faq: [
      { q: 'Can I buy RIDGE?', a: 'Not in this drop. RIDGE was the first design and stays here for the record.' },
    ],
  },
];

export const DROP = TEES.filter((t) => t.status === 'drop');
export const teeBySlug = (slug: string) => TEES.find((t) => t.slug === slug);
/** The first picture of a tee: its back on a model. */
export const teeThumb = (t: Tee) => t.images[0].src;
export const teeFront = (t: Tee) => t.images.find((i, n) => n > 0 && i.kind === 'model')?.src;

/** The home lineup heading and intro (said once on the home page). */
export const LINEUP = {
  title: 'Air. Fire. Ice.',
  body: 'Three tees, one climb. Summit is the sky above the ridge. Molten is the fire you row toward. Icefall is the last pitch before sunrise.',
};
