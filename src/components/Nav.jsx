import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Ic, SocialGlyph, SOCIALS } from './Icons';
import { shopeeUrl, tiktokUrl, withUtm, scrollToId } from '../data';
import { PromoBar } from './Promo';

function Wordmark() {
  return (
    <Link to="/" aria-label="Cheffy's Crystals home" className="nav__wordmark" style={{ display: 'inline-flex', lineHeight: 0 }}>
      <img src="/assets/logo.png" alt="Cheffy's Crystals logo" style={{ height: 56, width: 56, borderRadius: 14, display: 'block', boxShadow: '0 0 0 1px rgba(255,255,255,.06)' }}/>
    </Link>
  );
}

function Announce() {
  return (
    <div className="announce">✦ Now on <b>Shopee</b> &amp; <b>TikTok Shop</b> · Nationwide delivery · Starting at <b>₱20</b> ✦</div>
  );
}

export function Nav() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const is = (p) => pathname === p ? ' active' : '';

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (open) {
      // Locking scroll removes the scrollbar, which shrinks the viewport's
      // visible width and shifts any `position: fixed` element (like our
      // mobile overlay/panel) left by the scrollbar's width, clipping it.
      // Compensate by padding the body by exactly that width so nothing shifts.
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      if (scrollbarWidth > 0) document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
    };
  }, [open]);

  // These links point at sections on the homepage. A plain <a href="/#id">
  // click doesn't reliably make React Router notice the hash changed when
  // we're already on that route (no full navigation happens), so ScrollManager
  // never re-runs and the page just sits still. When we're already home, jump
  // there ourselves instead; otherwise let the normal full-page navigation
  // happen and ScrollManager handles the scroll once we land.
  const jumpHome = (id) => (e) => {
    setOpen(false);
    if (pathname === '/' && scrollToId(id)) e.preventDefault();
  };

  const navLinks = (
    <>
      <a className="nav__link" href={withUtm(shopeeUrl, 'nav_shopee')} target="_blank" rel="noopener" data-platform="shopee" data-placement="nav">Shopee</a>
      <a className="nav__link" href={withUtm(tiktokUrl, 'nav_tiktok')} target="_blank" rel="noopener" data-platform="tiktok" data-placement="nav">TikTok</a>
      <a className="nav__link" href="/#visit-store" onClick={jumpHome('visit-store')}>Visit Us</a>
      <Link className={'nav__link' + is('/services')} to="/services">Services</Link>
      <Link className={'nav__link nav__link--gold' + is('/quiz')} to="/quiz">Find Your Crystal</Link>
      <a className="nav__link" href="/#guide" onClick={jumpHome('guide')}>Crystal Guide</a>
      <Link className={'nav__link' + is('/blog')} to="/blog">Blog</Link>
      <Link className={'nav__link' + is('/about')} to="/about">Our Story</Link>
      <a className="nav__link" href="/#reviews" onClick={jumpHome('reviews')}>Reviews</a>
      <Link className={'nav__link' + is('/community')} to="/community">Community</Link>
    </>
  );

  return (
    <>
      <PromoBar/>
      <Announce/>
      <header className="nav">
        <div className="wrap nav__inner">
          <Wordmark/>
          <nav className="nav__links" aria-label="Main navigation">
            {navLinks}
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Link className="btn btn--gold btn--sm nav__quiz-btn" to="/quiz" aria-label="Find your crystal quiz">Quiz</Link>
            <a className="btn btn--neon btn--sm nav__shop-btn" href={withUtm(shopeeUrl, 'nav_shop_button_shopee')} target="_blank" rel="noopener" data-platform="shopee" data-placement="nav" style={{ textDecoration: 'none', gap: 6 }}><SocialGlyph.Shopee width="14" height="14"/> Shopee</a>
            <a className="btn btn--ghost btn--sm nav__shop-btn nav__shop-btn--secondary" href={withUtm(tiktokUrl, 'nav_shop_button_tiktok')} target="_blank" rel="noopener" data-platform="tiktok" data-placement="nav" style={{ textDecoration: 'none', gap: 6 }}><SocialGlyph.TikTok width="14" height="14"/> TikTok</a>
            <button
              type="button"
              className="nav__mobile-toggle icon-btn"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <Ic.x/> : <Ic.menu/>}
            </button>
          </div>
        </div>
        <div className={'nav__mobile-panel' + (open ? ' nav__mobile-panel--open' : '')}>
          <nav className="nav__mobile-links" aria-label="Mobile navigation">
            {navLinks}
          </nav>
        </div>
      </header>
      {open && <div className="nav__mobile-overlay" onClick={() => setOpen(false)} aria-hidden="true"></div>}
    </>
  );
}

export function Footer() {
  const { pathname } = useLocation();
  // Same fix as the Nav links above: jump directly when we're already on the
  // route that owns the target section, otherwise let the full-page
  // navigation to the other route happen normally.
  const jumpTo = (id, onRoute) => (e) => {
    if (pathname === onRoute && scrollToId(id)) e.preventDefault();
  };
  return (
    <footer className="footer">
      <div className="nebula" style={{ opacity: .5 }}></div>
      <div className="wrap" style={{ position: 'relative', padding: '72px 28px 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1.2fr', gap: 40, marginBottom: 48 }} className="foot-grid">
          <div>
            <Link to="/" aria-label="Cheffy's Crystals home" style={{ display: 'inline-flex', lineHeight: 0 }}>
              <img src="/assets/logo.png" alt="Cheffy's Crystals" style={{ height: 64, width: 64, borderRadius: 14, display: 'block' }}/>
            </Link>
            <p style={{ maxWidth: 300, marginTop: 18, color: 'var(--muted)', fontSize: 14.5 }}>
              Affordable, authentic healing crystals — sourced with love, sold with honesty. Bringing good energy to every Filipino home.
            </p>
            <p className="script" style={{ fontSize: 26, color: 'var(--magenta-2)', marginTop: 10, transform: 'rotate(-3deg)' }}>— Cheffy 💜</p>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 16 }}>Explore</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <a className="foot-link" href={withUtm(shopeeUrl, 'footer_shopee')} target="_blank" rel="noopener" data-platform="shopee" data-placement="footer">Shop on Shopee</a>
              <a className="foot-link" href={withUtm(tiktokUrl, 'footer_tiktok')} target="_blank" rel="noopener" data-platform="tiktok" data-placement="footer">Shop on TikTok</a>
              <Link className="foot-link" to="/quiz">Find Your Crystal</Link>
              <a className="foot-link" href="/#guide" onClick={jumpTo('guide', '/')}>Crystal Guide</a>
              <Link className="foot-link" to="/blog">Blog</Link>
              <Link className="foot-link" to="/about">Our Story</Link>
              <a className="foot-link" href="/#reviews" onClick={jumpTo('reviews', '/')}>Reviews</a>
              <Link className="foot-link" to="/services">Services</Link>
              <Link className="foot-link" to="/community">Community</Link>
              <a className="foot-link" href="/about#faq" onClick={jumpTo('faq', '/about')}>FAQ</a>
              <Link className="foot-link" to="/legal">Legal &amp; BIR Registration</Link>
            </div>
          </div>
          <div>
            <div className="eyebrow" style={{ marginBottom: 16 }}>Find us</div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              {SOCIALS.map((s) => {
                const G = SocialGlyph[s.name];
                const platform = s.name === 'Shopee' ? 'shopee' : s.name === 'TikTok' ? 'tiktok' : '';
                return <a key={s.name} className="soc" href={s.url} target="_blank" rel="noopener" aria-label={s.name} title={s.name} data-platform={platform || undefined} data-placement="footer" style={{ '--soc-c': s.color }}><G/></a>;
              })}
            </div>
            <p style={{ color: 'var(--muted)', fontSize: 13.5, margin: 0 }}>@cheffyscrystals · Cheffy's Crystals</p>
          </div>
        </div>
        <div className="hairline" style={{ marginBottom: 24 }}></div>
        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 12.5, color: 'var(--muted-2)', fontFamily: 'var(--mono)' }}>
          <span>© 2026 Cheffy's Crystals · Philippines</span>
          <span>Crystals support wellbeing — they are not a substitute for medical care.</span>
        </div>
        <div style={{ marginTop: 20 }}>
          <Link to="/legal" aria-label="View our BIR Registration seal" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src="/assets/bir-registration-seal.jpg" alt="BIR Registered" style={{ height: 40, width: 'auto', borderRadius: 6, display: 'block' }}/>
            <span style={{ fontSize: 12, color: 'var(--muted-2)', fontFamily: 'var(--mono)', textDecoration: 'underline', textUnderlineOffset: '3px' }}>BIR Registered — view certificate</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
