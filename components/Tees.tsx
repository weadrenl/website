'use client';
import { useRef, useState } from 'react';
import { img } from '@/lib/assets';
import { DROP, SIZE_CHART, cm, sizeLabel, teeFront, teeThumb, type Tee } from '@/lib/designs';
import { ACTIVE_OFFER, OFFERS, SET_NUMBERED, setSaving } from '@/lib/offers';
import { track } from '@/lib/track';
import { useStore } from './Store';
import { useChrome } from './Chrome';
import { Modal } from './Modal';
import { rupee } from './hooks';

/**
 * One tee as a card: the back first, the front a swipe away (a tap opens the tee's page). Used by the home lineup and the
 * "Other tees in the drop" row, so both look the same.
 */
export function TeeCard({ t, from, eager = false }: { t: Tee; from: string; eager?: boolean }) {
  const { product } = useStore();
  const p = product(t.slug);
  const front = teeFront(t);
  const strip = useRef<HTMLDivElement>(null);
  const [side, setSide] = useState(0);
  const pics = [{ src: teeThumb(t), label: 'Back' }, ...(front ? [{ src: front, label: 'Front' }] : [])];
  return (
    <article className="tc">
      <a className="tc-link" href={`/tees/${t.slug}`} data-track="tee_open" data-track-props={JSON.stringify({ id: t.slug, from })} aria-label={`${t.name}: ${t.hook} See the tee`} />
      {/* Above the card's link so a sideways swipe turns the tee; a tap still opens its page. */}
      <div className="tc-pics" ref={strip} onClick={() => { track('tee_open', { id: t.slug, from }); window.location.href = `/tees/${t.slug}`; }} onScroll={(e) => { const el = e.currentTarget; setSide(Math.round(el.scrollLeft / Math.max(1, el.clientWidth))); }}>
        {pics.map((x, i) => (
          <figure key={x.src} className="frame">
            <img className="cut" src={img(x.src)} width={512} height={1024} alt={`${t.name} tee, ${x.label.toLowerCase()}, on a model`} loading={eager && i === 0 ? 'eager' : 'lazy'} decoding="async" />
          </figure>
        ))}
      </div>
      {pics.length > 1 && (
        <div className="tc-sides" aria-hidden="true">{pics.map((x, i) => <i key={x.label} className={side === i ? 'on' : ''} />)}<span>{pics[side]?.label}</span></div>
      )}
      <div className="tc-text">
        <p className="eyebrow">{t.element ?? 'Earlier batch'}</p>
        <h3>{t.name}</h3>
        <p className="tc-hook">{t.hook}</p>
        {p && <p className="tc-price">{rupee(p.price)}</p>}
      </div>
    </article>
  );
}

/** The size chart: measured on the tee, first column fixed, scrolls sideways inside its own box on a phone. */
export function SizeTable({ size }: { size?: string | null }) {
  return (
    <div className="st">
      <div className="st-scroll" tabIndex={0} role="region" aria-label="Size chart, scrolls sideways">
        <table>
          <caption className="sr-only">Garment measurements for each size, in inches and centimetres</caption>
          <thead><tr><th scope="col">Size</th><th scope="col">Chest around</th><th scope="col">Chest flat (half)</th><th scope="col">Length</th><th scope="col">Shoulder</th></tr></thead>
          <tbody>
            {SIZE_CHART.map((r) => (
              <tr key={r.size} className={size === r.size ? 'on' : ''}>
                <th scope="row">{sizeLabel(r.size)}</th>
                {[r.chest, r.half, r.length, r.shoulder].map((v, i) => <td key={i}>{v} in<small>{cm(v)} cm</small></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="st-note"><b>Measured on the tee, not on you.</b> Lay your favourite tee flat, measure across the chest, double it, and compare with &ldquo;Chest around&rdquo;.</p>
    </div>
  );
}

export function SizeSheet({ open, onClose, size }: { open: boolean; onClose: () => void; size?: string | null }) {
  return (
    <Modal open={open} onClose={onClose} label="Size guide" sheet>
      <div className="guide">
        <div className="modal-top"><span className="eyebrow">Size guide</span><button className="x" onClick={onClose}>Close</button></div>
        <h3>Oversized, dropped shoulder, boxy.</h3>
        <SizeTable size={size} />
        <p className="fine">Wrong size? One free exchange within 7 days of delivery.</p>
      </div>
    </Modal>
  );
}

/** Size chips: S to 2XL, big tap targets, one choice. */
export function SizeChips({ sizes, value, onPick, label }: { sizes: string[]; value: string | null; onPick: (s: string) => void; label: string }) {
  return (
    <div className="chips" role="radiogroup" aria-label={label}>
      {sizes.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={value === s} className={value === s ? 'on' : ''} onClick={() => onPick(s)}>{sizeLabel(s)}</button>
      ))}
    </div>
  );
}

/** One line about the running offer, for a tee's title block. '' when none runs. */
export function useOfferLine() {
  const { items } = useStore();
  const prices = Object.fromEntries(items.map((p) => [p.id, p.price]));
  if (ACTIVE_OFFER === 'set') { const s = setSaving(prices); return s.saving > 0 ? `All three as a set: ${rupee(s.price)}, ${rupee(s.saving)} less.` : ''; }
  if (ACTIVE_OFFER === 'b2g1') return 'Buy any 3 from the drop, the cheapest is free.';
  if (ACTIVE_OFFER === 'tier') return OFFERS.tier.tiers.map((t) => `Any ${t.min}: ${t.pct}% off`).reverse().join('. ') + '.';
  return '';
}

/**
 * The offer block (home, under the lineup; each tee's page). The set gets a card with the three tees and one button; the other
 * two offers are a plain line, because the bag already shows the progress.
 */
export function OfferBlock({ size }: { size?: string | null }) {
  const { items } = useStore();
  const line = useOfferLine();
  const [open, setOpen] = useState(false);
  if (ACTIVE_OFFER === 'none' || !line) return null;
  if (ACTIVE_OFFER !== 'set') {
    return (
      <section className="offer" aria-labelledby="offer-t">
        <p className="eyebrow">Offer</p>
        <h2 id="offer-t" className="offer-t">{OFFERS[ACTIVE_OFFER].name}</h2>
        <p className="offer-p">{line} The discount shows as its own line in the bag.</p>
      </section>
    );
  }
  const prices = Object.fromEntries(items.map((p) => [p.id, p.price]));
  const s = setSaving(prices);
  const set = DROP.filter((t) => items.some((p) => p.id === t.slug));
  return (
    <section className="offer offer-set" aria-labelledby="offer-t">
      <div className="offer-pics" aria-hidden="true">
        {set.map((t) => <figure key={t.slug} className="frame"><img src={img(teeThumb(t))} width={512} height={1024} alt="" loading="lazy" decoding="async" /></figure>)}
      </div>
      <div>
        <p className="eyebrow">Get the set</p>
        <h2 id="offer-t" className="offer-t">{OFFERS.set.name}</h2>
        <p className="offer-p">{set.map((t) => t.name).join(', ').replace(/, ([^,]*)$/, ' and $1')} in one order for {rupee(s.price)}. Bought one by one they come to {rupee(s.separate)}, so the set is {rupee(s.saving)} less.{SET_NUMBERED ? ' Each set carries a numbered label.' : ''}</p>
        <button className="btn" onClick={() => { setOpen(true); track('set_open'); }}>Get the set <i className="sep">·</i> {rupee(s.price)}</button>
      </div>
      <SetSheet open={open} onClose={() => setOpen(false)} size={size ?? null} />
    </section>
  );
}

/** Pick a size for each of the three, then one button adds all three. */
function SetSheet({ open, onClose, size }: { open: boolean; onClose: () => void; size: string | null }) {
  const { items, addMany } = useStore();
  const { showAdded } = useChrome();
  const set = DROP.map((t) => items.find((p) => p.id === t.slug)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const [sizes, setSizes] = useState<Record<string, string | null>>({});
  const [warn, setWarn] = useState('');
  const [guide, setGuide] = useState(false);
  const pick = (id: string) => sizes[id] ?? size;
  const add = () => {
    const missing = set.filter((p) => !pick(p.id));
    if (missing.length) return setWarn(`Pick a size for ${missing.map((p) => p.name).join(' and ')}.`);
    if (!addMany(set.map((p) => ({ p, size: pick(p.id)! })))) return setWarn('Your bag is full: one order holds up to 10 tees.');
    track('add_set', { sizes: set.map((p) => `${p.id}:${pick(p.id)}`).join(',') });
    setWarn(''); onClose();
    showAdded({ id: set[0].id, size: pick(set[0].id)!, at: Date.now() });
  };
  return (
    <>
      <Modal open={open && !guide} onClose={onClose} label="Get the set" sheet>
        <div className="guide set-sheet">
          <div className="modal-top"><span className="eyebrow">{OFFERS.set.name}</span><button className="x" onClick={onClose}>Close</button></div>
          {set.map((p) => (
            <div key={p.id} className="set-row">
              <img src={img(p.thumb)} width={64} height={128} alt="" />
              <div>
                <p><b>{p.name}</b> <span className="fine">{rupee(p.price)}</span></p>
                <SizeChips sizes={p.sizes} value={pick(p.id)} label={`Size for ${p.name}`} onPick={(v) => { setSizes((x) => ({ ...x, [p.id]: v })); setWarn(''); }} />
              </div>
            </div>
          ))}
          <button type="button" className="tlink" onClick={() => setGuide(true)}>Size guide</button>
          <p className={`warn ${warn ? 'show' : ''}`} role="alert">{warn}</p>
          <button className="btn btn-wide" onClick={add}>Add all three <i className="sep">·</i> {rupee(OFFERS.set.price)}</button>
          <p className="fine center">The set price applies while all three are in your bag.</p>
        </div>
      </Modal>
      <SizeSheet open={open && guide} onClose={() => setGuide(false)} />
    </>
  );
}
