# ADRENL website

Next.js 15 (App Router) + React 19 + TypeScript. Motion: GSAP (ScrollTrigger) and Lenis.
Fonts (self-hosted in `public/fonts`): Fraunces (display) and Schibsted Grotesk (text, UI, numbers).
Schibsted is used for every price because it has a real ₹ glyph; Fraunces does not in its Latin subset.

## Run
    npm install
    npm run dev        # http://localhost:3000
    npm run build && npm start
    npm run lint       # type-check

## How the site is put together
All tee data lives in `lib/designs.ts` (`TEES`): slug, name, element, hook, story, front line, price, images, status, FAQ.
The home lineup, the product pages, the bag and the lab read from it. Offers live in `lib/offers.ts`.

Home (`/`): hero film, the lineup "Air. Fire. Ice." (three cards,
back first, front a swipe away, a tap opens the tee's page), the offer block, "The tee" (four points, one fabric and fit
list for every tee, size guide), the drop (one source: the backend's open switch), FAQ (`lib/faq.ts`, prices from the
live catalogue), footer. Phones get a bar at the bottom with the bag or "See the tees".

Tee pages (`/tees/summit`, `/tees/molten`, `/tees/icefall`, `/tees/ridge`; `app/tees/[slug]/page.tsx`,
`components/TeePage.tsx`): 4:5 gallery (swipe, dots), the design-preview line once, name, hook, price, offer line, size
chips S to 2XL with the chosen size's chest and length, Size guide sheet, Add to bag (and a sticky bar on phones once
that button scrolls away), story, the tee (labelled rows), size table, delivery and exchange, the set, the other tees,
the lab's heart, three questions. Title `<Name> | ADRENL`, canonical on the bare domain, Product JSON-LD (no ratings),
share image `public/og/<slug>.jpg`. `/?tee=<slug>` (older links) forwards to the tee's page.

Shared shell (`components/Chrome.tsx`): header (logo, Lab, Try on, Sign in on wide screens, Bag with a count read out to
screen readers), footer, bag drawer, account sheet, "Added to your bag". `components/WhatsApp.tsx`: the green chat button on
every page (not /lab or /insights), opening WhatsApp to `BUSINESS.whatsapp` with a message typed in (the tee's name on its page). `components/Tees.tsx`: tee card, size chips,
size table and sheet, offer block and the set sheet.

## The store switch (`NEXT_PUBLIC_STORE_OPEN`)

The shop is **closed** by default: tee pages are a lookbook ("Launching 15 January, 1 PM." where the buy button was), no bag, no offers,
`/checkout` is a 404, copy says "Batch 01 · 15 January". It is a **build-time** flag (`lib/store.ts`, baked in by `next.config.mjs`).
To open: set `NEXT_PUBLIC_STORE_OPEN=true` in the Vercel project's environment variables and redeploy (a new build is required).
To close again: remove it or set anything else, and redeploy. Also set `CHECKOUT_OPEN` on the shop backend (`pay/`) to match: the site
switch hides the UI; the backend switch is what stops orders being created. Where wording must vanish from a closed build the test is
written inline (`process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? ... : ...`); `/llms.txt` is a route (`app/llms.txt/route.ts`) for the same reason.

## Offers (`lib/offers.ts`)
Two offers run together: the Set (`SET.price`, all three drop designs) and Buy any 2
(`ANY_TWO_PRICE`, flat Rs 1,649 for any two since 2026-12-06; 0 turns it off). The rule: full sets first, then the rest in pairs at the flat price, an odd one
out (the cheapest) at full price; never stacked on one tee; RIDGE never discounted. `priceBag(lines, shipping)` is the only
place a total is worked out: the bag, the checkout summary and the shop backend (`pay/src/server.mjs`, the amount sent to
Zoho Payments) all call it, and the discount is always its own line. Tests: `npm test` (Node 23.6+).
Changing an offer means deploying both the site and the backend (see `pay/README.md`).

## Open items for the owner (each lives in one constant)
| Item | Where |
|---|---|
| Drop name: "Batch 01" or "Mountain release 4" | `DROP_LABEL`, `lib/designs.ts` (the set's name, "The Batch 01 Set", is in `OFFERS.set.name`, `lib/offers.ts`) |
| Prices SUMMIT 899, MOLTEN 1,099, ICEFALL 899 | `TEES[].price`, `lib/designs.ts`, and the backend table (`pay/scripts/add-drop-tees.mjs`) |
| Set price 2,199 | `OFFERS.set.price`, `lib/offers.ts` |
| Buy any 2 flat price (1,649) | `ANY_TWO_PRICE`, `lib/offers.ts` |
| Whether the bag rule is right for 4+ tees | `priceBag`, `lib/offers.ts` |
| Keep /lab and /try hidden or delete them | `app/lab`, `app/try` (noindex, unlinked) |
| Photos of the finished tees | `PREVIEW_IMAGES`, `lib/designs.ts` |
| Whether the set is numbered | `SET_NUMBERED`, `lib/offers.ts` |
| Preorder state and opening date text | `SITE.dropISO`, `dropLabel`, `dropShort`, `lib/data.ts`; open or not comes from `CHECKOUT_OPEN` in the backend |
| Care copy | `CARE_COPY`, `lib/designs.ts` |
| Cancelling one tee from an offer | `homeFaq` in `lib/faq.ts` and the Refunds page, `lib/legal.ts` |
| RIDGE for sale or archive only | `forSale` on RIDGE, `lib/designs.ts` |
| Design-preview line (off once real photos exist) | `PREVIEW_IMAGES`, `lib/designs.ts` |
| Back print size (28 / 32 cm proposed) | not published anywhere until locked |
| Sleeve length, sleeve opening, hem width | not shown; add columns to `SIZE_CHART` once measured |
| Whether /try lists the new tees | `TRY_TEES`, `components/TryRoom.tsx` (the live try-on has RIDGE, GARUD, MARCOS only) |
| Pictures: SUMMIT and MOLTEN fronts show plain "ADRENL" lettering, not the A mark + DRENL lockup; ICEFALL front and flat lay show the dropped axe-and-rope front (left out of its page); RIDGE front shows a printed logo and its old flat lay a chest print (left out); no front emboss close-ups or square flat lays exist yet; SUMMIT's back print lettering shows colour noise (needs the designer's original) | `TEES[].images`, `lib/designs.ts` |

## Hero film
One film since 2026-12-06 (founder's call): the hiker on the ridge, Pexels video 35655934 (free for commercial use, no attribution).
A 9-second seamless loop (the last second cross-fades into the first frame), 24 fps, H.264, in two cuts: `hiker2-16x9` (1440 x 810,
about 1.3 MB) and `hiker2-9x16` (720 x 1280, about 1.0 MB, cropped on the hiker for phones). Only one cut is downloaded.
Its still (about 20 KB) is preloaded in `<head>` and shown from the first paint over a dusk-coloured hero, so the hero is never black;
the film fades in only once it is really playing. A head script warms the right cut into the cache early, and `/video/*` is served
with a one-year immutable cache (`next.config.mjs`), so a repeat visit starts at once. Reduced-motion, data-saver and 2G visitors get
the still only. The old three films (ridge, garud, marcos) are still in `public/video` but unused.
Made with `CRF=24 MAXRATE=1.5M scripts/prep-film.sh <raw.mp4> hiker2-16x9 0 9 land` and `... hiker2-9x16 0 9 crop:0.5`.

To rebuild or add one (needs ffmpeg with libx264 and libwebp):
    scripts/prep-film.sh <raw.mp4> garud-16x9 0 8 land
    scripts/prep-film.sh <raw.mp4> garud-9x16 0 8 crop:0.44
Then list it in `HERO_FILMS` in `lib/data.ts`. Empty the list to fall back to the drawn dawn scene.
Best upgrade later: your own footage of the finished tees on the road, shot in 4K landscape so one clip gives both cuts.

## Where things live
- `lib/data.ts`              site, business (ADRENL LLP), copy (`COPY`), `HERO_FILMS`, the first three designs for the lab, quotes
- `components/Hero.tsx`      hero, film player; `Dawn.tsx` is the drawn fallback scene (canvas, cheap on phones)
- `components/Story.tsx`, `Lineup.tsx`, `Sections.tsx` (the tee, drop, voices, FAQ); `Chrome.tsx` (header, footer, bag); `Tees.tsx`; `TeePage.tsx`
- `components/TryRoom.tsx`   `/try`, the trial room's door: asks the live try-on server whether it is open (`TRYON` in `lib/data.ts`)
- `components/Lab.tsx`       `/lab`, the private design lab: each design under consideration on a person. Entries and status in `lib/lab.ts`,
                             pictures in `public/img/lab/<id>/`. Noindex, disallowed in robots, not linked
- `public/pitch/`            `/pitch` (`/pitchdeck` and `/deck` redirect there), the pitch deck: a static page copied in by
                             `../pitch-deck/site.sh` from `pitch-deck/master-deck.html`; edit the deck there, not here. Present
                             button (one slide, full screen), PDF download, `#5` in the address opens slide 5. Noindex (meta and
                             X-Robots-Tag in `next.config.mjs`), disallowed in robots, not linked
                             `/pitch/video` (`/pitchvideo` and `/video` redirect there) plays `public/pitch/ADRENL-pitch-video.mp4`, the
                             104-second explainer from `pitch-deck/explainer/`
- `components/Engrave.tsx`   SVG: contours, ridge edge, compass rose, route line, tee drawing, icons
- `components/Site.tsx`      home shell: smooth scroll, intro, buy bar, global reveals
- `app/layout.tsx`           SEO: metadata, Open Graph, JSON-LD (Organization, WebSite); each tee page adds its Product
- `public/img`               cut-outs (`*-model.png` source, `*-model.webp` served), flat lays, print plates (`*-art*.webp`)
- `scripts/prep-images.mjs`  converts the cut-outs to WebP and extracts the back prints as WebP plates
- `scripts/prep-film.sh`     prepares hero films (needs ffmpeg)
- `scripts/build-og.mjs`     renders `public/og.jpg` with the local Chrome

## Images
After replacing a photo (keep names and the 512 x 1024 size), run `node scripts/prep-images.mjs`.
Higher-resolution photos of the finished samples are the biggest visual upgrade available.

## Adding real friend quotes
Edit `QUOTES` in `lib/data.ts` (only with the person's permission):
    { text: 'Their words', name: 'First name', context: 'Rider, Pune' }
The section appears automatically once there is at least one quote.

## Going live with this rework
The backend must sell SUMMIT, MOLTEN and ICEFALL and price with `lib/offers.ts` before the site goes out, or those tees
sit in the bag with "Checkout opens with the drop". Order: deploy the backend (`pay/README.md`), add the tees
(`pay/scripts/add-drop-tees.mjs`, with confirmed prices), then push the site.
