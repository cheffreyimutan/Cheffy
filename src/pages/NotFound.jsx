import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Nav, Footer } from '../components/Nav';
import { Ic, Spark } from '../components/Icons';
import { useReveal } from '../hooks/useReveal';

const HOME_TITLE = "Cheffy's Crystals — Authentic Healing Crystals Philippines | From ₱20";

export default function NotFound() {
  useReveal();

  useEffect(() => {
    const robots = document.querySelector('meta[name="robots"]');
    const prevRobots = robots?.getAttribute('content');
    const prevTitle = document.title;
    document.title = "Page not found — Cheffy's Crystals";
    robots?.setAttribute('content', 'noindex, follow');
    return () => {
      document.title = prevTitle || HOME_TITLE;
      if (prevRobots) robots?.setAttribute('content', prevRobots);
    };
  }, []);

  return (
    <>
      <Nav/>
      <main>
        <section className="bg-cosmic" style={{ position: 'relative', overflow: 'hidden', minHeight: '70vh' }}>
          <div className="nebula"></div>
          <Spark size={18} color="var(--gold)" style={{ position: 'absolute', top: '22%', right: '12%', opacity: .8 }}/>
          <Spark size={12} color="var(--cyan)" style={{ position: 'absolute', bottom: '24%', left: '8%', opacity: .7 }}/>
          <div className="wrap" style={{ position: 'relative', padding: 'clamp(72px,10vw,120px) 28px clamp(64px,8vw,96px)', maxWidth: 760 }}>
            <p className="eyebrow">✦ 404</p>
            <h1 className="display-l" style={{ marginTop: 16, maxWidth: 640 }}>This page isn't here.</h1>
            <p style={{ fontSize: 'clamp(16px,1.5vw,19px)', color: 'var(--muted)', maxWidth: 520, marginTop: 18 }}>
              The link may be old, or the page moved. Head home and we'll help you find the right stone.
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 32 }}>
              <Link className="btn btn--neon" to="/" style={{ textDecoration: 'none' }}>Back home <Ic.arrow/></Link>
              <Link className="btn btn--ghost" to="/#shop" style={{ textDecoration: 'none' }}>Browse the shop</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer/>
    </>
  );
}
