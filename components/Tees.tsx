'use client';
import { useEffect, useRef, useState } from 'react';
import { img } from '@/lib/assets';
import { DROP, SIZE_CHART, cm, sizeLabel, teeFront, teeThumb, type Tee } from '@/lib/designs';
import { ANY_TWO, ANY_TWO_PRICE, SET, setSaving } from '@/lib/offers';
import { track } from '@/lib/track';
import { useStore } from './Store';
import { useChrome } from './Chrome';
import { Modal } from './Modal';
import { rupee } from './hooks';
import { STORE_OPEN } from '@/lib/store';

/**
 * One tee as a card: the back on a 4:5 tile, the front on hover (desktop). Element, name, price. The whole card is the link.
 * `small` is the "More from Batch 01" size.
 */
/** A number that counts up from 0 the first time it scrolls into view (straight to the value with reduced motion). */
function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(to);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    setN(0);
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now(), dur = 1300;
      const tick = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        setN(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{rupee(n)}</span>;
}

/** The selling price, with the crossed-out MRP and the percentage off when the tee has one. */
export function Price({ p }: { p: { price: number; mrp?: number } }) {
  if (!p.mrp || p.mrp <= p.price) return <>{rupee(p.price)}</>;
  const off = Math.round((1 - p.price / p.mrp) * 100);
  return (
    <>
      <s className="mrp"><span className="sr-only">MRP </span>{rupee(p.mrp)}</s> <span className="sp">{rupee(p.price)}</span> <em className="off">{off}% off</em>
    </>
  );
}

export function TeeCard({ t, from, eager = false, small = false }: { t: Tee; from: string; eager?: boolean; small?: boolean }) {
  const { product } = useStore();
  const p = product(t.slug);
  const front = teeFront(t);
  return (
    <a className={`tc ${small ? 'is-small' : ''}`} href={`/tees/${t.slug}`} data-track="tee_open" data-track-props={JSON.stringify({ id: t.slug, from })}>
      <figure className="frame">
        <img className="cut" src={img(teeThumb(t))} width={512} height={1024} alt={`${t.name} tee, back`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        {front && <img className="cut tc-front" src={img(front)} width={512} height={1024} alt="" loading="lazy" decoding="async" aria-hidden="true" />}
      </figure>
      <span className="tc-text">
        {!small && t.element && <span className="tc-el">{t.element}</span>}
        <b className="tc-name">{t.name}</b>
        {p && <span className="tc-price"><Price p={p} /></span>}
      </span>
    </a>
  );
}

/** The size chart: measured on the tee, first column fixed, scrolls sideways inside its own box on a phone. */
export function SizeTable({ size }: { size?: string | null }) {
  return (
    <div className="st">
      <div className="st-scroll" tabIndex={0} role="region" aria-label="Size chart, scrolls sideways">
        <table>
          <caption className="sr-only">Garment measurements for each size, in inches and centimetres</caption>
          <thead><tr><th scope="col">Size</th><th scope="col">Chest around</th><th scope="col">Chest flat</th><th scope="col">Length</th><th scope="col">Shoulder</th></tr></thead>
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
      <p className="st-note">Measured on the tee, not on you.</p>
    </div>
  );
}

export function SizeSheet({ open, onClose, size }: { open: boolean; onClose: () => void; size?: string | null }) {
  return (
    <Modal open={open} onClose={onClose} label="Size guide" sheet>
      <div className="guide">
        <div className="modal-top"><span className="eyebrow">Size guide</span><button className="x" onClick={onClose}>Close</button></div>
        <SizeTable size={size} />
      </div>
    </Modal>
  );
}

/** Size chips: S to 2XL, big tap targets, one choice. */
export function SizeChips({ sizes, value, onPick, label, alert = false }: { sizes: string[]; value: string | null; onPick: (s: string) => void; label: string; alert?: boolean }) {
  return (
    <div className={`chips ${alert ? 'is-alert' : ''}`} role="radiogroup" aria-label={label}>
      {sizes.map((s) => (
        <button key={s} type="button" role="radio" aria-checked={value === s} className={value === s ? 'on' : ''} onClick={() => onPick(s)}>{sizeLabel(s)}</button>
      ))}
    </div>
  );
}

/** "Buy any 2 for Rs 1,649  ·  The Set Rs 2,199", or the part that runs. '' when neither does. */
export function offerLine() {
  if (!STORE_OPEN) return '';
  return [
    ANY_TWO_PRICE > 0 ? `${ANY_TWO.name} for ${rupee(ANY_TWO_PRICE)}` : '',
    SET.price > 0 ? `The ${SET.short} ${rupee(SET.price)}` : '',
  ].filter(Boolean).join('  ·  ');
}

/**
 * The two offers side by side (stacked on a phone): Buy any 2, and the Set with its three tees and one button.
 * `pick` is where "Pick two" goes: the lineup on the home page.
 */
export function Offers({ size, pick }: { size?: string | null; pick: string }) {
  const { items } = useStore();
  const [open, setOpen] = useState(false);
  const s = setSaving(Object.fromEntries(items.map((p) => [p.id, p.price])));
  const three = DROP.filter((t) => items.some((p) => p.id === t.slug));
  // Savings against the list price (MRP) the shop backend holds, the same crossed-out numbers the cards show.
  const mrps = three.map((t) => { const p = items.find((x) => x.id === t.slug)!; return p.mrp ?? p.price; }).sort((a, b) => b - a);
  const setMrp = mrps.reduce((a, b) => a + b, 0), setOff = Math.max(0, setMrp - SET.price);
  const pairOff = mrps.length >= 2 ? Math.max(0, mrps[0] + mrps[1] - ANY_TWO_PRICE) : 0;
  if (!STORE_OPEN || (ANY_TWO_PRICE <= 0 && SET.price <= 0)) return null;
  return (
    <section className="offers" id="offers" aria-label="Offers">
      {ANY_TWO_PRICE > 0 && (
        <div className="ot ot-two" data-reveal>
          <div className="ot-pics ot-fan" aria-hidden="true">
            {three.map((t) => <figure key={t.slug} className="frame"><img className="cut" src={img(teeThumb(t))} width={512} height={1024} alt="" loading="lazy" decoding="async" /></figure>)}
          </div>
          <h2 className="ot-big">{ANY_TWO.name}</h2>
          <p className="ot-price"><span className="sp">{rupee(ANY_TWO_PRICE)}</span> <span className="ot-for">for any two</span></p>
          {pairOff > 0 && <p className="ot-save"><i aria-hidden="true" />Save up to <CountUp to={pairOff} /> on MRP</p>}
          <a className="btn btn-line btn-shine" href={pick} data-track="offer_click" data-track-props='{"offer":"any_two"}'>Pick two</a>
        </div>
      )}
      {SET.price > 0 && s.saving > 0 && three.length === SET.designs.length && (
        <div className="ot ot-set" data-reveal>
          <div className="ot-pics" aria-hidden="true">
            {three.map((t) => <figure key={t.slug} className="frame"><img className="cut" src={img(teeThumb(t))} width={512} height={1024} alt="" loading="lazy" decoding="async" /></figure>)}
          </div>
          <h2 className="ot-big">{SET.name}</h2>
          <p className="ot-price">{setMrp > s.price && <s className="mrp">{rupee(setMrp)}</s>} <span className="sp">{rupee(s.price)}</span>{setOff > 0 && <em className="off">{Math.round((setOff / setMrp) * 100)}% off</em>}</p>
          {setOff > 0 && <p className="ot-save"><i aria-hidden="true" />Save <CountUp to={setOff} /> on MRP</p>}
          <button className="btn btn-shine" onClick={() => { setOpen(true); track('set_open'); }}>Get the set</button>
          <SetSheet open={open} onClose={() => setOpen(false)} size={size ?? null} />
        </div>
      )}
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
    if (missing.length) return setWarn(`Pick a size for ${missing.map((p) => p.name).join(' and ')}`);
    if (!addMany(set.map((p) => ({ p, size: pick(p.id)! })))) return setWarn('One order holds up to 10 tees');
    track('add_set', { sizes: set.map((p) => `${p.id}:${pick(p.id)}`).join(',') });
    setWarn(''); onClose();
    showAdded({ id: set[0].id, size: pick(set[0].id)!, at: Date.now() });
  };
  return (
    <>
      <Modal open={open && !guide} onClose={onClose} label={SET.name} sheet>
        <div className="guide set-sheet">
          <div className="modal-top"><span className="eyebrow">{SET.name}</span><button className="x" onClick={onClose}>Close</button></div>
          {set.map((p) => (
            <div key={p.id} className="set-row">
              <img src={img(p.thumb)} width={64} height={128} alt="" />
              <div>
                <p><b>{p.name}</b></p>
                <SizeChips sizes={p.sizes} value={pick(p.id)} label={`Size for ${p.name}`} onPick={(v) => { setSizes((x) => ({ ...x, [p.id]: v })); setWarn(''); }} />
              </div>
            </div>
          ))}
          <button type="button" className="tlink" onClick={() => setGuide(true)}>Size guide</button>
          <p className={`warn ${warn ? 'show' : ''}`} role="alert">{warn}</p>
          <button className="btn btn-wide" onClick={add}>Add all three <i className="sep">·</i> {rupee(SET.price)}</button>
        </div>
      </Modal>
      <SizeSheet open={open && guide} onClose={() => setGuide(false)} />
    </>
  );
}
