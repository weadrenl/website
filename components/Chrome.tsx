'use client';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { BUSINESS, COPY, SITE } from '@/lib/data';
import { DROP_LABEL } from '@/lib/designs';
import { fromPrice } from '@/lib/catalog';
import { useStore } from './Store';
import { Account } from './Checkout';
import { AddedSheet, BagDrawer, type Added } from './Bag';
import { Mark } from './Mark';
import { BusinessInfo, PolicyLinks } from './Business';
import { Contours } from './Engrave';
import { rupee } from './hooks';

type Chrome = { openBag: () => void; openAccount: () => void; showAdded: (a: Added) => void; bump: boolean; added: Added | null };
const Ctx = createContext<Chrome | null>(null);
export function useChrome() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useChrome outside ChromeProvider');
  return c;
}

/** The bag drawer, the account sheet and the "Added to your bag" sheet, shared by every shop page. */
export function ChromeProvider({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const [account, setAccount] = useState(false);
  const [added, setAdded] = useState<Added | null>(null);
  const [bump, setBump] = useState(false);
  const showAdded = useCallback((a: Added) => { setAdded(a); setBump(true); setTimeout(() => setBump(false), 600); }, []);
  const openBag = useCallback(() => { setAdded(null); setDrawer(true); }, []);
  const openAccount = useCallback(() => setAccount(true), []);
  const closeAdded = useCallback(() => setAdded(null), []);
  return (
    <Ctx.Provider value={{ openBag, openAccount, showAdded, bump, added }}>
      {children}
      <AddedSheet added={added} onClose={closeAdded} onView={openBag} />
      <BagDrawer open={drawer} onClose={() => setDrawer(false)} />
      <Account open={account} onClose={() => setAccount(false)} />
    </Ctx.Provider>
  );
}

/**
 * The header on every shop page: logo, Lab, Try on, account, Bag. Nothing hidden behind a menu: on a phone the account link
 * moves to the footer and the bag, and the rest stays in view.
 */
export function NavBar({ home = false }: { home?: boolean }) {
  const { units, user } = useStore();
  const { openBag, openAccount, bump } = useChrome();
  return (
    <header className={`nav ${home ? 'on-dark' : 'is-scrolled is-page'}`}>
      <a href={home ? '#top' : '/'} className="brand" aria-label={home ? 'ADRENL, back to top' : 'ADRENL home'}><Mark className="brand-mark" title="" /><span>ADRENL</span></a>
      <div className="nav-right">
        <a className="nav-a" href="/lab" data-track="nav_click" data-track-props='{"to":"lab"}'>Lab</a>
        <a className="nav-a" href="/try" data-track="nav_click" data-track-props='{"to":"try"}'>Try on</a>
        <button className="acct-btn" onClick={openAccount} data-track="account_open">{user ? 'Orders' : 'Sign in'}</button>
        <button className={`bag-btn ${bump ? 'bump' : ''}`} onClick={openBag} aria-label={`Bag, ${units} ${units === 1 ? 'tee' : 'tees'}`}>
          Bag{units > 0 && <span className="bag-n" aria-hidden="true">{units}</span>}
        </button>
      </div>
      {/* Says the new count out loud when it changes. */}
      <span className="sr-only" aria-live="polite">{units ? `${units} ${units === 1 ? 'tee' : 'tees'} in your bag` : ''}</span>
    </header>
  );
}

/** The night footer on every shop page. `home` keeps its links on the page. */
export function Footer({ home = false }: { home?: boolean }) {
  const { cat, user } = useStore();
  const { openAccount } = useChrome();
  const h = (id: string) => (home ? `#${id}` : `/#${id}`);
  return (
    <footer className="foot">
      <Contours className="foot-topo" seed={9} rings={14} />
      <div className="wrap">
        <div className="foot-top">
          <h2 className="foot-title">{COPY.foot.title}<br /><em>{COPY.foot.titleEm}</em></h2>
          <a className="btn btn-paper" href={h('lineup')}>See the tees</a>
        </div>
        <div className="foot-cols">
          <div><p className="eyebrow">The drop</p><p>{DROP_LABEL}: {cat.open ? `${COPY.live.badge.toLowerCase()}.` : `opens ${SITE.dropLabel}.`}<br />From {rupee(fromPrice(cat))} a tee.</p></div>
          <div><p className="eyebrow">Explore</p><p className="foot-links"><a href={h('lineup')}>The tees</a><a href={h('build')}>Fabric and fit</a><a href={h('faq')}>FAQ</a><a href="/lab">Design lab</a><a href="/try">Try ADRENL on, live</a><button className="foot-acct" onClick={openAccount}>{user ? 'Your orders' : 'Sign in'}</button></p></div>
          <div><p className="eyebrow">Policies</p><PolicyLinks /></div>
          <div><p className="eyebrow">Contact</p><BusinessInfo /></div>
        </div>
        <div className="foot-brand" aria-hidden="true"><Mark className="foot-mark" /><span className="foot-word">ADRENL</span></div>
        <div className="foot-row"><span>&copy; 2026 {BUSINESS.legalName}</span><span>Adrenaline, worn.</span><a href={home ? '#top' : '#main'}>Back to top</a></div>
      </div>
    </footer>
  );
}
