// GA4 measurement id. Production builds use the cheffyscrystals.com property
// unless VITE_GA_MEASUREMENT_ID is set at build time. Local `vite` / localhost
// stays off so development traffic does not hit the production property.
// When the id is empty, gtag.js is not loaded. Events still land on
// window.dataLayer so the funnel can be checked locally.

const PRODUCTION_MEASUREMENT_ID = 'G-0GRF26KCY2';

function isLocalHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function resolveMeasurementId() {
  const override = String(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (override) return override;
  if (!import.meta.env.PROD || isLocalHost()) return '';
  return PRODUCTION_MEASUREMENT_ID;
}

export const GA_MEASUREMENT_ID = resolveMeasurementId();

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

// GA4 already records one page_view on tag load, and Enhanced Measurement
// records another when the History API changes (React Router). Push a
// dataLayer breadcrumb for local checks, but do not also send gtag page_view.
export function trackPageView(pagePath) {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: 'page_view', page_path: pagePath });
}

export function initAnalytics() {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (!GA_MEASUREMENT_ID) return;
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  // Leave send_page_view at the default (true) so the landing page is counted
  // once. SPA navigations are counted once by Enhanced Measurement.
  window.gtag('config', GA_MEASUREMENT_ID);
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
