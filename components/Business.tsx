import { BUSINESS as B, POLICIES, waLink } from '@/lib/data';

/** How to reach ADRENL, and the registered address on one line. Shown in the footer of every page (payment providers check for it). */
export function BusinessInfo() {
  return (
    <address className="biz">
      <span className="biz-reach">
        {B.whatsapp && <a href={waLink('Hi ADRENL, I have a question.')} target="_blank" rel="noopener noreferrer">WhatsApp us</a>}
        <a href={`tel:${B.tel}`}>Call +91 {B.phone}</a>
      </span>
      {B.legalName}, {B.street}, {B.city}, {B.state} {B.pin}
    </address>
  );
}

export function PolicyLinks() {
  return <p className="foot-links">{POLICIES.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</p>;
}
