import { BUSINESS as B, POLICIES } from '@/lib/data';

/** How to reach ADRENL, and the registered address on one line. Shown in the footer of every page (payment providers check for it). */
export function BusinessInfo() {
  return (
    <address className="biz">
      <a href={`tel:${B.tel}`}>+91 {B.phone}</a><br />
      {B.legalName}, {B.street}, {B.city}, {B.state} {B.pin}
    </address>
  );
}

export function PolicyLinks() {
  return <p className="foot-links">{POLICIES.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</p>;
}
