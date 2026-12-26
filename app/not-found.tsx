import Link from 'next/link';

export default function NotFound() {
  const home = process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1' ? '/edition#b' : '/';
  const collection = process.env.NODE_ENV === 'development' && process.env.ADRENL_LOCAL_STUDY === '1' ? '/edition#b-collection' : '/#collection';
  return (
    <main id="main" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', padding: '32px 24px', background: '#f1ebe0', color: '#151713' }}>
      <div style={{ maxWidth: 540, textAlign: 'left' }}>
        <p style={{ fontSize: 13, letterSpacing: '.15em', marginBottom: 16 }}>ADRENL / 404</p>
        <h1 style={{ fontFamily: 'Fraunces, Georgia, serif', fontWeight: 400, fontSize: 'clamp(42px,7vw,76px)', lineHeight: 1, margin: '0 0 20px' }}>A different trail.</h1>
        <p style={{ fontSize: 16, lineHeight: 1.6, margin: '0 0 24px' }}>This page isn’t available. Take the long way back to the collection.</p>
        <Link href={home} style={{ display: 'inline-block', padding: '13px 23px', background: '#293a28', color: '#f1ebe0', textDecoration: 'none', marginRight: 18 }}>Back to homepage</Link>
        <Link href={collection} style={{ textDecoration: 'underline', display: 'inline-block', paddingBlock: 12 }}>Explore the tees</Link>
      </div>
    </main>
  );
}
