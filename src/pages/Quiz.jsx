import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Nav, Footer } from '../components/Nav';
import { PromoVoucherCard } from '../components/Promo';
import { GemMedia } from '../components/GemGlyph';
import { Ic, Spark } from '../components/Icons';
import { QUIZ_STEPS, recommendCrystals } from '../quiz';
import { formatPeso, knownPrice, productShopeeUrl, withUtm } from '../data';
import { track } from '../analytics';
import { isPromoEligible } from '../config/promo';

export default function Quiz() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [matches, setMatches] = useState([]);
  const total = QUIZ_STEPS.length;
  const showingResults = step >= total;
  const current = step >= 0 && step < total ? QUIZ_STEPS[step] : null;

  function start() {
    track('quiz_start', { page_path: '/quiz' });
    setMatches([]);
    setStep(0);
  }

  function choose(value) {
    const spec = QUIZ_STEPS[step];
    const nextAnswers = { ...answers, [spec.id]: value };
    setAnswers(nextAnswers);
    track('quiz_step', {
      step_number: step + 1,
      step_name: spec.id,
      answer: value,
    });
    if (step === total - 1) {
      const picked = recommendCrystals(nextAnswers);
      setMatches(picked);
      track('quiz_complete', {
        recommended_crystals: picked.map((item) => item.product.name).join(', '),
        intent: nextAnswers.intent,
        form: nextAnswers.form,
        budget: nextAnswers.budget,
        use: nextAnswers.use,
      });
      setStep(total);
      return;
    }
    setStep(step + 1);
  }

  function retake() {
    setAnswers({});
    setMatches([]);
    setStep(-1);
  }

  return (
    <>
      <Nav />
      <main>
        <section className="bg-cosmic" style={{ position: 'relative', overflow: 'hidden' }}>
          <div className="nebula"></div>
          <Spark size={18} color="var(--gold)" style={{ position: 'absolute', top: '18%', right: '10%', opacity: .8 }} />
          <Spark size={12} color="var(--cyan)" style={{ position: 'absolute', bottom: '22%', left: '8%', opacity: .7 }} />
          <div className="wrap" style={{ position: 'relative', padding: 'clamp(48px,7vw,88px) 28px clamp(28px,4vw,40px)', textAlign: 'center' }}>
            <p className="eyebrow">✦ Find your crystal</p>
            <h1 className="display-l" style={{ marginTop: 14 }}>A stone that fits this season.</h1>
            <p style={{ color: 'var(--muted)', maxWidth: 540, margin: '16px auto 0', fontSize: 17 }}>
              Four quick questions. Two or three matches from the live collection, with prices and a direct Shopee link.
            </p>
          </div>
          <div className="hairline"></div>
        </section>

        <section className="bg-aura section">
          <div className="wrap" style={{ maxWidth: 880 }}>
            {step < 0 && (
              <div className="quiz-card">
                <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ One minute</p>
                <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>Tell us what you need.</h2>
                <p style={{ color: 'var(--ink-soft)', marginTop: 12, fontSize: 16.5, lineHeight: 1.7 }}>
                  Intention, the shape you like, a budget, and where the stone will live. We will pick from the same crystals on the shop — amethyst, clear quartz, rose quartz, citrine, black tourmaline, and the rest of the hand-checked lineup.
                </p>
                <button type="button" className="btn btn--neon" style={{ marginTop: 22 }} onClick={start}>
                  Start the quiz <Ic.arrow />
                </button>
              </div>
            )}

            {current && (
              <div className="quiz-card">
                <div className="quiz-progress" aria-hidden="true">
                  <span style={{ width: `${((step) / total) * 100}%` }}></span>
                </div>
                <p className="quiz-step-label">Step {step + 1} of {total} · {current.kicker}</p>
                <h2 className="display-m" style={{ color: 'var(--ink)', marginTop: 8 }}>{current.title}</h2>
                <div className="quiz-options" role="group" aria-label={current.title}>
                  {current.options.map((option) => {
                    const selected = answers[current.id] === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        className={`quiz-option${selected ? ' is-selected' : ''}`}
                        onClick={() => choose(option.value)}
                      >
                        <b>{option.label}</b>
                        <span>{option.hint}</span>
                      </button>
                    );
                  })}
                </div>
                <div style={{ marginTop: 18 }}>
                  <button type="button" className="btn btn--gold btn--sm" onClick={() => setStep((n) => n - 1)}>
                    Back
                  </button>
                </div>
              </div>
            )}

            {showingResults && (
              <div>
                <div className="quiz-card" style={{ marginBottom: 22 }}>
                  <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Your matches</p>
                  <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>These lined up with what you told us.</h2>
                  <p style={{ color: 'var(--ink-soft)', marginTop: 10 }}>
                    Prices are in Philippine pesos and checkout stays on Shopee. You can retake this any time.
                  </p>
                </div>
                <PromoVoucherCard placement="quiz_result" utmContent="quiz_result" />
                <div className="quiz-results">
                  {matches.map(({ product, reason, price }) => {
                    const href = withUtm(productShopeeUrl(product), `quiz_result_${product.id}`);
                    const showPrice = knownPrice(price);
                    return (
                      <article key={product.id} className="card" data-product-name={product.name} data-price-php={showPrice ?? ''}>
                        <div className="card__media">
                          <GemMedia p={product} />
                        </div>
                        <div className="card__body">
                          <div className="card__intent">{product.intent} · {product.cat}</div>
                          <h3 className="card__name">{product.name}</h3>
                          {showPrice != null && <p className="card__price">{formatPeso(showPrice)}</p>}
                          <p style={{ margin: 0, color: 'var(--ink-soft)', fontSize: 14.5, lineHeight: 1.6 }}>{reason}</p>
                          {isPromoEligible(product) && (
                            <p className="promo-callout__note">CHEFWEB20 takes ₱20 off eligible orders from ₱199.</p>
                          )}
                          <a
                            className="btn btn--neon btn--sm btn--block"
                            href={href}
                            target="_blank"
                            rel="noopener"
                            style={{ marginTop: 'auto', textDecoration: 'none' }}
                            data-platform="shopee"
                            data-placement="quiz_result"
                            data-product-name={product.name}
                            data-price-php={showPrice ?? ''}
                          >
                            Shop on Shopee <Ic.arrow width="15" height="15" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 28 }}>
                  <button type="button" className="btn btn--gold" onClick={retake}>Retake the quiz</button>
                  <Link className="btn btn--ink" to="/#shop">Browse the full collection</Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
