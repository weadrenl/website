'use client';
import { useEffect, useRef, useState } from 'react';
import { SITE } from '@/lib/data';
import { img } from '@/lib/assets';
import { track } from '@/lib/track';
import { useStore, MAX_UNITS, type BagItem } from './Store';
import { rupee } from './hooks';
import { Modal } from './Modal';
import { CheckIcon } from './Engrave';
import { sizeLabel } from '@/lib/designs';

export type Added = { id: string; size: string; at: number };

/** − n + with the limits spelled out to screen readers. */
export function Qty({ it, where }: { it: BagItem; where: 'bag' | 'checkout' }) {
  const { setQty, units } = useStore();
  const change = (q: number) => { setQty(it.key, q); track('qty_change', { id: it.id, size: it.size, qty: q, where }); };
  return (
    <div className="qty" role="group" aria-label={`Quantity of ${it.name} size ${it.size}`}>
      <button type="button" onClick={() => change(it.qty - 1)} disabled={it.qty <= 1} aria-label="One fewer">−</button>
      <output aria-live="polite">{it.qty}</output>
      <button type="button" onClick={() => change(it.qty + 1)} disabled={units >= MAX_UNITS} aria-label="One more">+</button>
    </div>
  );
}

/** The bag's lines: picture, design, size, quantity, line price. Used by the drawer and the checkout summary. */
export function BagLines({ where, compact = false }: { where: 'bag' | 'checkout'; compact?: boolean }) {
  const { bag, product, removeItem } = useStore();
  return (
    <ul className={`lines ${compact ? 'is-compact' : ''}`}>
      {bag.map((it) => {
        const p = product(it.id);
        return (
          <li key={it.key}>
            <span className="line-img">{p && <img src={img(p.thumb)} alt="" width={64} height={128} />}{compact && it.qty > 1 && <i className="line-n">{it.qty}</i>}</span>
            <span className="line-t">
              <b>{p ? <a href={`/tees/${it.id}`}>{it.name}</a> : it.name}</b>
              <span>{it.colour} <i className="sep">·</i> Size {sizeLabel(it.size)}</span>
              {!compact && <Qty it={it} where={where} />}
            </span>
            <span className="line-r">
              <b>{rupee(it.price * it.qty)}</b>
              {it.qty > 1 && <small>{rupee(it.price)} each</small>}
              {!compact && <button className="tlink" onClick={() => { removeItem(it.key); track('remove_from_bag', { id: it.id, size: it.size, where }); }}>Remove</button>}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** Subtotal, the offer's discount on its own line, shipping, total. Same numbers as the payment amount. */
export function Sums() {
  const { totals, cat } = useStore();
  return (
    <dl className="sum">
      <div><dt>Subtotal</dt><dd>{rupee(totals.subtotal)}</dd></div>
      {totals.discount > 0 && <div className="sum-off"><dt>{totals.label}</dt><dd>&minus;{rupee(totals.discount)}</dd></div>}
      <div><dt>Shipping</dt><dd>{cat.shipping ? rupee(cat.shipping) : 'Free'}</dd></div>
      <div className="sum-t"><dt>Total</dt><dd>{rupee(totals.total)}</dd></div>
    </dl>
  );
}

/** Why checkout is not offered yet, in one line, or '' when it is. */
export function useCheckoutHold() {
  const { cat, canCheckout, bag } = useStore();
  if (canCheckout || !bag.length) return '';
  return cat.open ? 'Checkout for these tees opens with the drop.' : `Checkout opens ${SITE.dropShort}`;
}

/** The mini cart. Checkout itself lives on /checkout. */
export function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { bag, items, units, totals, ready, canCheckout, cat } = useStore();
  const hold = useCheckoutHold();
  const missing = items.filter((p) => !bag.some((x) => x.id === p.id));
  useEffect(() => { if (open) track('view_bag', { units, value: totals.total }); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const card = (p: (typeof items)[number], empty?: boolean) => (
    <a key={p.id} href={`/tees/${p.id}`} onClick={onClose} data-track="bag_suggest" data-track-props={JSON.stringify({ id: p.id, ...(empty ? { empty: true } : {}) })}>
      <img src={img(p.thumb)} alt="" width={64} height={128} /><b>{p.name}</b><span>{rupee(p.price)}</span>
    </a>
  );

  return (
    <Modal open={open} onClose={onClose} label="Your bag" side>
      <div className="bag">
        <div className="modal-top"><span className="eyebrow">Your bag{units ? ` · ${units}` : ''}</span><button className="x" onClick={onClose}>Close</button></div>
        {ready && !bag.length ? (
          <div className="bag-empty">
            <h3 className="form-t">Your bag is empty.</h3>
            <p className="form-p">Air, fire and ice. Pick one, or all three.</p>
            <div className="suggest">{items.map((p) => card(p, true))}</div>
          </div>
        ) : (
          <div className="bag-body">
            <BagLines where="bag" />
            {totals.nudge && <p className="nudge">{totals.nudge}</p>}
            {missing.length > 0 && (
              <div className="also">
                <p className="eyebrow">The rest of the drop</p>
                <div className="suggest">{missing.map((p) => card(p))}</div>
              </div>
            )}
          </div>
        )}
        {bag.length > 0 && (
          <div className="bag-foot">
            <Sums />
            {canCheckout
              ? <a className="btn btn-wide" href="/checkout" data-track="checkout_click" data-track-props='{"from":"bag"}'>Checkout <i className="sep">·</i> {rupee(totals.total)}</a>
              : <button className="btn btn-wide" disabled>{hold}</button>}
            <button className="tlink center-link" onClick={onClose}>Keep shopping</button>
            <p className="fine center">{canCheckout ? 'Prices include taxes. You pay on the secure Zoho Payments page.' : 'Your bag is saved on this device. Nothing is reserved or charged.'}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

/**
 * Right after "Add to bag": what went in, what the bag holds now, and the two ways on. Sits at the bottom on phones,
 * under the nav on desktop. Leaves by itself after a few seconds unless the pointer or focus is on it.
 */
export function AddedSheet({ added, onClose, onView }: { added: Added | null; onClose: () => void; onView: () => void }) {
  const { product, units, totals, canCheckout, bag } = useStore();
  const why = useCheckoutHold();
  const [hold, setHold] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    clearTimeout(t.current);
    if (added && !hold) t.current = setTimeout(onClose, 6500);
    return () => clearTimeout(t.current);
  }, [added, hold, onClose]);
  const p = added && product(added.id);
  const line = added && bag.find((x) => x.id === added.id && x.size === added.size);
  return (
    <div className={`added ${added ? 'show' : ''}`} role="status" aria-live="polite" aria-hidden={!added}
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      {p && added && (
        <>
          <div className="added-top"><span className="added-ok"><CheckIcon />Added to your bag</span><button className="x" onClick={() => { onClose(); track('added_sheet', { action: 'dismiss' }); }} aria-label="Close">Close</button></div>
          <div className="added-item">
            <img src={img(p.thumb)} alt="" width={64} height={128} />
            <span><b>{p.name}</b><span>{p.colour} <i className="sep">·</i> Size {sizeLabel(added.size)}{line && line.qty > 1 ? ` · ×${line.qty}` : ''}</span></span>
            <b>{rupee(p.price)}</b>
          </div>
          <p className="added-sum">Bag: {units} {units === 1 ? 'tee' : 'tees'} <i className="sep">·</i> {rupee(totals.total)}</p>
          {totals.nudge && <p className="nudge">{totals.nudge}</p>}
          <div className="added-actions">
            <button className="btn btn-sm btn-line" onClick={() => { onClose(); onView(); track('added_sheet', { action: 'view_bag' }); }}>View bag</button>
            {canCheckout
              ? <a className="btn btn-sm" href="/checkout" data-track="checkout_click" data-track-props='{"from":"added_sheet"}'>Checkout</a>
              : <button className="btn btn-sm" disabled title={why}>Checkout not open yet</button>}
          </div>
        </>
      )}
    </div>
  );
}
