import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Policy } from '@/lib/legal';
import { UPDATED } from '@/lib/legal';
import { Mark } from './Mark';
import { BusinessInfo, PolicyLinks } from './Business';
import { BUSINESS } from '@/lib/data';

/** A policy page: plain paper, the brand at the top, the business details at the bottom. No motion. */
export function LegalPage({ p }: { p: Policy }) {
  const localEdition = process.env.NODE_ENV === "development" && process.env.ADRENL_LOCAL_STUDY === "1";
  return (
    <>
      <header className="lg-nav">
        <a href="/" className="brand" aria-label="ADRENL home"><Mark className="brand-mark" title="" /><span>ADRENL</span></a>
        <a className="tlink" href="/">Back to the shop</a>
      </header>
      <main id="main" className="wrap lg">
        <p className="eyebrow">Last updated {UPDATED}</p>
        <h1>{p.title}</h1>
        <p className="lg-intro">{p.intro}</p>
        {p.sections.map((s) => (
          <section key={s.h}>
            <h2>{s.h}</h2>
            {s.p.map((t) => <p key={t}>{localEdition && t.includes(BUSINESS.street) ? `Call or WhatsApp ${BUSINESS.phone} for assistance.` : t}</p>)}
          </section>
        ))}
      </main>
      {(localEdition || process.env.NODE_ENV === "production") ? <>
        <link rel="stylesheet" href="/edition-footer.css" />
        <footer className="edition-shared-footer" dangerouslySetInnerHTML={{ __html: readFileSync(join(process.cwd(), "preview/edition-footer.html"), "utf8") }} />
      </> : <footer className="foot lg-foot">
        <div className="wrap">
          <div className="foot-cols">
            <div><p className="eyebrow">Shop</p><p className="foot-links"><a href="/">adrenl.com</a><a href="/#lineup">The tees</a><a href="/#faq">FAQ</a><a href="/try">Try ADRENL on, live</a></p></div>
            <div><p className="eyebrow">Policies</p><PolicyLinks /></div>
            <div><p className="eyebrow">Contact</p><BusinessInfo /></div>
          </div>
          <div className="foot-row"><span>&copy; 2026 {BUSINESS.legalName}</span><span>Adrenaline, worn.</span></div>
        </div>
      </footer>}
    </>
  );
}
