export const BREVO_FIELD_CAP = 200;

function singleLine(value) {
  return String(value || '')
    .replace(/[\r\n\u2028\u2029]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function trimToWordBoundary(value, cap = BREVO_FIELD_CAP) {
  const text = singleLine(value);
  if (text.length <= cap) return text;
  const ellipsis = '...';
  const budget = Math.max(0, cap - ellipsis.length);
  const sliced = text.slice(0, budget).trimEnd();
  const lastSpace = sliced.lastIndexOf(' ');
  const base = (lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced).trimEnd();
  return `${base}${ellipsis}`.slice(0, cap);
}

function firstSentence(value) {
  const text = singleLine(value);
  const match = text.match(/^(.+?[.!?])(?:\s|$)/);
  return match ? match[1] : text;
}

function conciseSummary(payload) {
  const reading = payload?.reading || {};
  const headline = singleLine(reading.headline);
  const reflection = firstSentence(reading.reflection);
  const summary = [headline, reflection].filter(Boolean).join(' ');
  if (summary) return trimToWordBoundary(summary);
  return trimToWordBoundary(payload?.summaryText);
}

function crystalNamesWithPrices(crystals) {
  const parts = (crystals || [])
    .map((crystal) => {
      const name = singleLine(crystal?.name);
      if (!name) return '';
      const price = singleLine(crystal?.price);
      return price ? `${name} (${price})` : name;
    })
    .filter(Boolean);

  const kept = [];
  for (const part of parts) {
    const next = [...kept, part].join(', ');
    if (next.length > BREVO_FIELD_CAP) break;
    kept.push(part);
  }
  if (kept.length) return kept.join(', ');
  return trimToWordBoundary(parts.join(', '));
}

export function compactShopeeUrl(url) {
  const raw = singleLine(url);
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    const productMatch = parsed.pathname.match(/\/product\/(\d+)\/(\d+)/);
    if (productMatch) {
      return `https://shopee.ph/product/${productMatch[1]}/${productMatch[2]}`;
    }
    const idMatch = parsed.pathname.match(/i\.(\d+)\.(\d+)/);
    if (idMatch) {
      return `https://shopee.ph/product/${idMatch[1]}/${idMatch[2]}`;
    }
    parsed.search = '';
    parsed.hash = '';
    return parsed.toString().replace(/\/$/, '');
  } catch {
    return raw.split('?')[0].split('#')[0];
  }
}

function crystalLinks(crystals) {
  const urls = [];
  for (const crystal of crystals || []) {
    const compact = compactShopeeUrl(crystal?.shopeeUrl);
    if (compact && !urls.includes(compact)) urls.push(compact);
  }

  const kept = [];
  for (const url of urls) {
    const next = [...kept, url].join(' ');
    if (next.length > BREVO_FIELD_CAP) break;
    kept.push(url);
  }
  return kept.join(' ');
}

export function buildBrevoFormFields(email, payload = {}) {
  return {
    EMAIL: trimToWordBoundary(email),
    QUIZ_SUMMARY: conciseSummary(payload),
    QUIZ_CRYSTALS: crystalNamesWithPrices(payload.crystals),
    QUIZ_LINKS: crystalLinks(payload.crystals),
    email_address_check: '',
    locale: 'en',
  };
}

export function encodeBrevoFormBody(fields) {
  const body = new FormData();
  for (const [key, value] of Object.entries(fields)) {
    body.set(key, value == null ? '' : String(value));
  }
  return body;
}

export function brevoAjaxActionUrl(url) {
  const parsed = new URL(url);
  parsed.searchParams.set('isAjax', '1');
  return parsed.toString();
}

export async function postBrevoForm(url, fields, fetchImpl = fetch) {
  // Brevo's sib-form script POSTs FormData to `${action}?isAjax=1`. A plain
  // POST to the action URL can return 200 without creating a contact.
  // Hosted Brevo forms do not send CORS headers. no-cors makes the response
  // opaque, so a resolved fetch is treated as success and a network failure
  // as an error.
  try {
    await fetchImpl(brevoAjaxActionUrl(url), {
      method: 'POST',
      mode: 'no-cors',
      body: encodeBrevoFormBody(fields),
    });
  } catch (err) {
    const error = new Error('request_failed');
    error.code = 'request_failed';
    error.cause = err;
    throw error;
  }
  return { ok: true };
}
