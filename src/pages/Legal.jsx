import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Nav, Footer } from '../components/Nav';
import { Spark } from '../components/Icons';
import { useReveal } from '../hooks/useReveal';
import { scrollToId } from '../data';

const SITE_URL = 'https://cheffyscrystals.com';

function SEOMeta() {
  useEffect(() => {
    const pageUrl = `${SITE_URL}/legal`;
    document.title = "Legal & BIR Registration — Cheffy's Crystals";
    const set = (sel, attr, val) => document.querySelector(sel)?.setAttribute(attr, val);
    set('meta[name="description"]', 'content', "Cheffy's Crystals is a BIR-registered business in the Philippines. View our BIR Certificate of Registration seal, business details, and a short privacy note for quiz emails and the mailing list.");
    set('link[rel="canonical"]', 'href', pageUrl);
    set('meta[property="og:url"]', 'content', pageUrl);
    set('meta[property="og:title"]', 'content', "Legal & BIR Registration — Cheffy's Crystals");
    set('meta[property="og:description"]', 'content', "Cheffy's Crystals is a BIR-registered business in the Philippines.");

    const schema = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "name": "Legal & BIR Registration — Cheffy's Crystals",
          "url": pageUrl,
          "description": "Cheffy's Crystals is a BIR-registered business in the Philippines. View our BIR Certificate of Registration seal and business details here.",
          // References the single canonical Organization node declared in index.html
          // instead of redeclaring it here with different/conflicting fields.
          "about": { "@id": `${SITE_URL}/#organization` }
        }
      ]
    };

    let el = document.getElementById('schema-legal');
    if (!el) { el = document.createElement('script'); el.id = 'schema-legal'; el.type = 'application/ld+json'; document.head.appendChild(el); }
    el.textContent = JSON.stringify(schema);
    return () => el?.remove();
  }, []);
  return null;
}

export default function Legal() {
  useReveal();
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) scrollToId(hash.replace('#', ''));
  }, [hash]);
  return (
    <>
      <SEOMeta/>
      <Nav/>
      <main>
        <section className="bg-cosmic" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="nebula"></div>
          <Spark size={18} color="var(--gold)" style={{ position: 'absolute', top: '20%', right: '10%', opacity: .8 }}/>
          <div className="wrap" style={{ position: 'relative', padding: 'clamp(56px,7vw,96px) 28px clamp(40px,5vw,64px)' }}>
            <div className="chip" style={{ background: 'rgba(255,46,154,.12)', color: 'var(--magenta-2)', boxShadow: 'inset 0 0 0 1px rgba(255,46,154,.3)', marginBottom: 22 }}>
              <Spark size={12} color="var(--magenta-2)"/> Legal
            </div>
            <h1 className="display-xl" style={{ maxWidth: 680 }}>Legal &amp; BIR Registration</h1>
            <p style={{ fontSize: 'clamp(16px,1.5vw,19px)', color: 'var(--muted)', maxWidth: 560, marginTop: 22 }}>
              Cheffy's Crystals is a registered taxpayer with the Philippine Bureau of Internal Revenue (BIR). Our official registration seal is displayed below, as required for businesses with an online presence.
            </p>
          </div>
          <div className="hairline"></div>
        </section>

        <section id="bir-registration" className="bg-aura section" style={{ scrollMarginTop: 90 }}>
          <div className="wrap" style={{ maxWidth: 720 }}>
            <div className="reveal" style={{ background: '#fff', borderRadius: 'var(--r-lg)', boxShadow: 'var(--shadow-card)', padding: 'clamp(20px,4vw,40px)', textAlign: 'center' }}>
              <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Official seal</p>
              <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>BIR Registration Seal Badge</h2>
              <img
                src="/assets/bir-registration-seal.jpg"
                alt="BIR Registration Seal Badge — Bureau of Internal Revenue, Registered 2024, RSN 54ARC20240000001073"
                style={{ width: '100%', maxWidth: 520, margin: 'clamp(20px,4vw,32px) auto 0', display: 'block', borderRadius: 'var(--r)', boxShadow: '0 10px 30px -12px rgba(0,0,0,.25)' }}
              />
              <div style={{ marginTop: 24, textAlign: 'left', color: 'var(--ink-soft)', fontSize: 14.5, lineHeight: 1.7 }}>
                <p style={{ margin: 0 }}><b style={{ color: 'var(--ink)' }}>Registered name:</b> Cheffy's Crystals</p>
                <p style={{ margin: '6px 0 0' }}><b style={{ color: 'var(--ink)' }}>RSN:</b> 54ARC20240000001073</p>
                <p style={{ margin: '6px 0 0' }}><b style={{ color: 'var(--ink)' }}>Registering authority:</b> Bureau of Internal Revenue, Philippines (<a href="https://www.bir.gov.ph" target="_blank" rel="noopener" style={{ color: 'var(--price)', textDecoration: 'underline' }}>www.bir.gov.ph</a>)</p>
              </div>
              <p style={{ marginTop: 20, fontSize: 13, color: 'var(--ink-muted)' }}>
                Scan the QR code above to verify this registration directly with the BIR.
              </p>
            </div>
          </div>
        </section>

        <section id="privacy" className="bg-aura-2 section" style={{ scrollMarginTop: 90 }}>
          <div className="wrap" style={{ maxWidth: 720 }}>
            <div className="reveal" style={{ background: '#fff', borderRadius: 'var(--r-lg)', boxShadow: 'var(--shadow-card)', padding: 'clamp(20px,4vw,40px)' }}>
              <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Privacy</p>
              <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>Quiz emails and the mailing list</h2>
              <div style={{ marginTop: 16, color: 'var(--ink-soft)', fontSize: 15.5, lineHeight: 1.7 }}>
                <p style={{ margin: 0 }}>
                  If you ask us to email your Find Your Crystal results, we use that address to send the summary you requested: your matches, why they were chosen, prices, Shopee links, and the CHEFWEB20 code when it is active.
                </p>
                <p style={{ margin: '12px 0 0' }}>
                  By sending your results, you are also added to the Cheffy's Crystals mailing list. We use that list for shop news and offers. You can unsubscribe anytime from a mailing-list email, or by messaging us.
                </p>
                <p style={{ margin: '12px 0 0' }}>
                  We do not sell your email address. Quiz answers stay on your device unless you choose to email the summary. Crystal meanings on this site are traditional associations, not medical advice.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer/>
    </>
  );
}
