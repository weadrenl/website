'use client';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { BUSINESS } from '@/lib/data';
import { DROP } from '@/lib/designs';
import { useStore } from './Store';
import { Account } from './Checkout';
import { AddedSheet, BagDrawer, type Added } from './Bag';
import { Mark } from './Mark';
import { BusinessInfo, PolicyLinks } from './Business';
import { Contours } from './Engrave';
import { STORE_OPEN } from '@/lib/store';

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
      {STORE_OPEN && <AddedSheet added={added} onClose={closeAdded} onView={openBag} />}
      {STORE_OPEN && <BagDrawer open={drawer} onClose={() => setDrawer(false)} />}
      <Account open={account} onClose={() => setAccount(false)} />
    </Ctx.Provider>
  );
}

/** The header on every shop page: logo left, Sign in and Bag right. Nothing else, and all three fit at 360 px. */
export function NavBar({ home = false }: { home?: boolean }) {
  const { units, user } = useStore();
  const { openBag, openAccount, bump } = useChrome();
  return (
    <header className={`nav ${home ? 'on-dark' : 'is-scrolled is-page'}`}>
      <a href={home ? '#top' : '/'} className="brand" aria-label={home ? 'ADRENL, back to top' : 'ADRENL home'}><Mark className="brand-mark" title="" /><span>ADRENL</span></a>
      <div className="nav-right">
        <button className="acct-btn" onClick={openAccount} data-track="account_open"><svg className="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg><span>{user ? 'Orders' : 'Sign in'}</span></button>
        {STORE_OPEN && (
          <button className={`bag-btn ${bump ? 'bump' : ''}`} onClick={openBag} aria-label={`Bag, ${units} ${units === 1 ? 'tee' : 'tees'}`}>
            <svg className="nav-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg><span className="bag-l">Bag</span>{units > 0 && <span className="bag-n" aria-hidden="true">{units}</span>}
          </button>
        )}
      </div>
      {/* Says the new count out loud when it changes. */}
      <span className="sr-only" aria-live="polite">{units ? `${units} ${units === 1 ? 'tee' : 'tees'} in your bag` : ''}</span>
    </header>
  );
}

/** The night footer on every shop page: Shop, Help, Contact. */
export function Footer() {
  return (
    <footer className="foot">
      <Contours className="foot-topo" seed={9} rings={14} />
      <div className="wrap">
        <div className="foot-cols">
          <div><p className="eyebrow">Shop</p><p className="foot-links">{DROP.map((t) => <a key={t.slug} href={`/tees/${t.slug}`}>{t.name[0] + t.name.slice(1).toLowerCase()}</a>)}</p></div>
          <div><p className="eyebrow">Help</p><PolicyLinks /></div>
          <div><p className="eyebrow">Contact</p><BusinessInfo /></div>
        </div>
        <div className="foot-brand" aria-hidden="true"><Mark className="foot-mark" /><span className="foot-word">ADRENL</span></div>
        <div className="foot-row"><span>&copy; 2026 {BUSINESS.legalName}</span></div>
      </div>
    </footer>
  );
}
