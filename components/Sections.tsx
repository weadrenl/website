'use client';
import { useState } from 'react';
import { COPY } from '@/lib/data';
import type { Faq as FaqT } from '@/lib/faq';
import { track } from '@/lib/track';

/** Line icons for the drop strip: an open tag, a needle and thread, a truck. 24 px, current colour. */
const ICONS = [
  <path key="0" d="M3 12.5V4.5A1.5 1.5 0 0 1 4.5 3h8l8.5 8.5-9 9L3 12.5zM8 8.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z" />,
  <path key="1" d="M19 3 5 17M16.5 3.5a1.8 1.8 0 1 1 3 2.5L18 7.5M5 17l-1.5 4 4-1.5M9 7c-4 1-6 4-5 7m11 3c3-1 5-3 5-7" />,
  <path key="2" d="M2 6h11v10H2zM13 9h4.5l3.5 3.5V16h-8M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
];

/** Three icon items, no paragraphs. The dispatch date itself shows at checkout. */
export function DropStrip() {
  return (
    <section className="strip" id="drop" aria-label={process.env.NEXT_PUBLIC_STORE_OPEN === 'true' ? 'How preorder works' : 'Batch 01'}>
      <ul className="wrap strip-row">
        {COPY.strip.map((x, i) => (
          <li key={x}>
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[COPY.strip.length === 2 && i === 1 ? 2 : i]}</svg>
            <span>{x}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Questions, all closed until tapped; one open at a time. */
export function Faq({ faq }: { faq: FaqT[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className="faq" id="faq" aria-labelledby="faq-t">
      <div className="wrap faq-grid">
        <h2 id="faq-t" className="faq-t">Questions</h2>
        <div className="faq-list">
          {faq.map((x, i) => (
            <div key={x.q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <h3><button aria-expanded={open === i} aria-controls={`faq-${i}`} id={`faq-b-${i}`} onClick={() => { setOpen(open === i ? null : i); if (open !== i) track('faq_open', { q: i }); }}><span>{x.q}</span><i aria-hidden="true" /></button></h3>
              <div className="faq-a" id={`faq-${i}`} role="region" aria-labelledby={`faq-b-${i}`}><div><p>{x.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
