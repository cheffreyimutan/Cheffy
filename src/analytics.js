// GA4 is optional. Set VITE_GA_MEASUREMENT_ID at build time (Render env var).
// Vite inlines it, so a dashboard change needs a rebuild to take effect.
// When the id is empty, gtag.js is not loaded. Events still land on
// window.dataLayer so the funnel can be checked locally.

const DEFAULT_MEASUREMENT_ID = '';

export const GA_MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID || DEFAULT_MEASUREMENT_ID;

const AI_REFERRERS = [
  'chatgpt.com',
  'chat.openai.com',
  'perplexity.ai',
  'claude.ai',
  'gemini.google.com',
  'copilot.microsoft.com',
  'you.com',
  'phind.com',
];

let aiReferralSent = false;

export function track(eventName, params = {}) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  const payload = { event: eventName };
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue;
    payload[key] = value;
  }
  window.dataLayer.push(payload);
  if (typeof window.gtag === 'function') {
    const { event, ...rest } = payload;
    window.gtag('event', event, rest);
  }
}

export function initAnalytics() {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (!GA_MEASUREMENT_ID) return;
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
  document.head.appendChild(script);
}

export function matchAiSource(referrer) {
  if (!referrer) return null;
  let host = '';
  try {
    host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return null;
  }
  return AI_REFERRERS.find((domain) => host === domain || host.endsWith(`.${domain}`)) || null;
}

export function trackAiReferral() {
  if (aiReferralSent || typeof document === 'undefined') return;
  const ai_source = matchAiSource(document.referrer);
  if (!ai_source) return;
  aiReferralSent = true;
  track('ai_referral_landing', {
    ai_source,
    landing_path: window.location.pathname,
  });
}

export function placementFromLink(el, href) {
  if (el?.dataset?.placement) return el.dataset.placement;
  let utm = '';
  try {
    utm = new URL(href, window.location.origin).searchParams.get('utm_content') || '';
  } catch {
    utm = '';
  }
  if (utm.includes('quiz_result')) return 'quiz_result';
  if (utm.includes('product_card')) return 'product_card';
  if (utm.includes('promo_bar')) return 'promo_bar';
  if (utm.includes('hero')) return 'hero';
  if (utm.includes('footer') || el?.closest?.('footer')) return 'footer';
  if (utm.startsWith('nav') || el?.closest?.('header, .nav')) return 'nav';
  if (utm) return utm;
  return 'other';
}

export function platformFromUrl(href) {
  try {
    const url = new URL(href, typeof window !== 'undefined' ? window.location.origin : 'https://cheffyscrystals.com');
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (host === 'shopee.ph' || host.endsWith('.shopee.ph')) return 'shopee';
    if (host === 'tiktok.com' || host.endsWith('.tiktok.com')) return 'tiktok';
    if (host === 'wa.me' || host === 'whatsapp.com' || host.endsWith('.whatsapp.com') || host === 'api.whatsapp.com') return 'whatsapp';
    if (host === 'docs.google.com' && url.pathname.includes('/forms/')) return 'consultation';
    return null;
  } catch {
    return null;
  }
}
