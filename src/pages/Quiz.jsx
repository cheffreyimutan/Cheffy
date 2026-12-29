import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Nav, Footer } from '../components/Nav';
import { PromoVoucherCard } from '../components/Promo';
import { QuizEmailForm } from '../components/QuizEmailForm';
import { GemMedia } from '../components/GemGlyph';
import { Ic, Spark } from '../components/Icons';
import { QUIZ_STEPS, recommendCrystals, buildQuizReading, buildQuizEmailPayload, quizAnswerParams } from '../quiz';
import { formatPeso, knownPrice, productShopeeUrl, withUtm } from '../data';
import { track } from '../analytics';
import { isPromoEligible } from '../config/promo';

const QUIZ_SESSION_KEY = 'cheffy-quiz-results';

function subscribeQuizSession() {
  return () => {};
}

function readQuizSession() {
  try {
    return sessionStorage.getItem(QUIZ_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

function parseQuizSession(raw) {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (saved?.step >= QUIZ_STEPS.length && saved.answers && Array.isArray(saved.matches) && saved.matches.length) {
      return saved;
    }
  } catch {
    return null;
  }
  return null;
}

export default function Quiz() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState({});
  const [matches, setMatches] = useState([]);
  const savedRaw = useSyncExternalStore(subscribeQuizSession, readQuizSession, () => '');
  const restored = step < 0 ? parseQuizSession(savedRaw) : null;
  const viewStep = restored ? restored.step : step;
  const viewAnswers = restored ? restored.answers : answers;
  const viewMatches = restored ? restored.matches : matches;
  const total = QUIZ_STEPS.length;
  const showingResults = viewStep >= total;
  const current = viewStep >= 0 && viewStep < total ? QUIZ_STEPS[viewStep] : null;
  const reading = useMemo(
    () => (showingResults ? buildQuizReading(viewAnswers, viewMatches) : null),
    [showingResults, viewAnswers, viewMatches],
  );
  const emailPayload = useMemo(
    () => (reading ? buildQuizEmailPayload(viewAnswers, viewMatches, reading) : null),
    [reading, viewAnswers, viewMatches],
  );

  useEffect(() => {
    if (step < total || !matches.length) return;
    sessionStorage.setItem(QUIZ_SESSION_KEY, JSON.stringify({ step, answers, matches }));
  }, [step, answers, matches, total]);

  function start() {
    sessionStorage.removeItem(QUIZ_SESSION_KEY);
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
        ...quizAnswerParams(nextAnswers),
      });
      setStep(total);
      return;
    }
    setStep(step + 1);
  }

  function retake() {
    sessionStorage.removeItem(QUIZ_SESSION_KEY);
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
              Five short questions about how you have been feeling. Two or three matches from the live collection, with prices and a direct Shopee link.
            </p>
          </div>
          <div className="hairline"></div>
        </section>

        <section className="bg-aura section">
          <div className="wrap" style={{ maxWidth: 880 }}>
            {viewStep < 0 && (
              <div className="quiz-card">
                <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ One minute</p>
                <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>Tell us how you have been.</h2>
                <p style={{ color: 'var(--ink-soft)', marginTop: 12, fontSize: 16.5, lineHeight: 1.7 }}>
                  No right answers. Just how speaking up, protection, rest, focus, heart, and hope have been sitting with you. We will pick from the same crystals on the shop — amethyst, clear quartz, rose quartz, citrine, black tourmaline, and the rest of the hand-checked lineup.
                </p>
                <button type="button" className="btn btn--neon" style={{ marginTop: 22 }} onClick={start}>
                  Start the quiz <Ic.arrow />
                </button>
              </div>
            )}

            {current && (
              <div className="quiz-card">
                <div className="quiz-progress" aria-hidden="true">
                  <span style={{ width: `${((viewStep + 1) / total) * 100}%` }}></span>
                </div>
                <p className="quiz-step-label">Step {viewStep + 1} of {total} · {current.kicker}</p>
                <h2 className="display-m" style={{ color: 'var(--ink)', marginTop: 8 }}>{current.title}</h2>
                {current.lead && (
                  <p style={{ color: 'var(--ink-soft)', marginTop: 10 }}>{current.lead}</p>
                )}
                <div className="quiz-options" role="group" aria-label={current.title}>
                  {current.options.map((option) => {
                    const selected = viewAnswers[current.id] === option.value;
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

            {showingResults && reading && (
              <div>
                <div className="quiz-card" style={{ marginBottom: 22 }}>
                  <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Your matches</p>
                  <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)' }}>{reading.headline}</h2>
                  <p style={{ color: 'var(--ink-soft)', marginTop: 12, fontSize: 16.5, lineHeight: 1.7 }}>
                    {reading.reflection}
                  </p>
                  <p style={{ color: 'var(--ink-soft)', marginTop: 12, fontSize: 16, lineHeight: 1.7 }}>
                    {reading.whyThese}
                  </p>
                  <p style={{ color: 'var(--ink-muted)', marginTop: 12, fontSize: 13.5, lineHeight: 1.6 }}>
                    {reading.disclaimer} Prices are in Philippine pesos and checkout stays on Shopee. You can retake this any time.
                  </p>
                </div>
                <PromoVoucherCard placement="quiz_result" utmContent="quiz_result" />
                <div className="quiz-results">
                  {viewMatches.map(({ product, reason, price }) => {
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
                          <p className="card__price">{showPrice != null ? formatPeso(showPrice) : 'See Shopee for price'}</p>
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
                {emailPayload && (
                  <div style={{ marginTop: 22 }}>
                    <QuizEmailForm
                      payload={emailPayload}
                      recommendedCrystals={viewMatches.map((item) => item.product.name).join(', ')}
                    />
                  </div>
                )}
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
