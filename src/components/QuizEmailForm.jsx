import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Ic } from './Icons';
import { track } from '../analytics';
import { deliverQuizResults, isQuizDeliveryConfigured } from '../quizDelivery';

export function QuizEmailForm({ payload, recommendedCrystals }) {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  if (!isQuizDeliveryConfigured()) return null;

  async function onSubmit(event) {
    event.preventDefault();
    if (company) return;
    setError('');
    track('quiz_email_submit', {
      recommended_crystals: recommendedCrystals,
      mailing_list: true,
    });
    setStatus('sending');
    try {
      await deliverQuizResults({ email, payload });
      track('quiz_email_success', {
        recommended_crystals: recommendedCrystals,
        mailing_list: true,
      });
      setStatus('sent');
    } catch (err) {
      const errorType = err?.code || 'send_failed';
      track('quiz_email_error', {
        error_type: errorType,
        mailing_list: true,
      });
      setStatus('idle');
      setError(
        errorType === 'invalid_email'
          ? 'Please enter a valid email address.'
          : 'We could not send that just now. Please try again in a moment.',
      );
    }
  }

  if (status === 'sent') {
    return (
      <div className="quiz-card quiz-email" role="status">
        <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Sent</p>
        <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)', fontSize: 'clamp(22px,3vw,30px)' }}>
          Sent! Check your inbox in a few minutes, and your spam folder just in case.
        </h2>
        <p style={{ color: 'var(--ink-soft)', marginTop: 10 }}>
          Your crystal summary is on its way, and you are on the Cheffy's Crystals mailing list. You can unsubscribe anytime.
        </p>
      </div>
    );
  }

  return (
    <div className="quiz-card quiz-email" style={{ position: 'relative' }}>
      <p className="eyebrow" style={{ color: 'var(--price)' }}>✦ Keep this with you</p>
      <h2 className="display-m" style={{ marginTop: 10, color: 'var(--ink)', fontSize: 'clamp(22px,3vw,30px)' }}>
        Send this to me via email
      </h2>
      <p style={{ color: 'var(--ink-soft)', marginTop: 10 }}>
        We will email your summary, the crystals that fit, prices, Shopee links, and the CHEFWEB20 code.
      </p>
      <form className="quiz-email__form" onSubmit={onSubmit} noValidate>
        <label className="quiz-email__label" htmlFor="quiz-email">
          Email address
        </label>
        <div className="quiz-email__row">
          <input
            id="quiz-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder="you@email.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className="btn btn--neon" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send'} <Ic.arrow />
          </button>
        </div>
        <div className="quiz-email__hp" aria-hidden="true">
          <label htmlFor="quiz-company">Company</label>
          <input
            id="quiz-company"
            name="company"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
          />
        </div>
        <p className="quiz-email__disclaimer">
          By sending your results, you'll be added to the Cheffy's Crystals mailing list and can unsubscribe anytime.{' '}
          <Link to="/legal#privacy">Privacy &amp; legal</Link>
        </p>
        {error && <p className="quiz-email__error" role="alert">{error}</p>}
      </form>
    </div>
  );
}
