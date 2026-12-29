export const BREVO_FIELD_CAP = 1000;

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id'];

function capField(value, cap = BREVO_FIELD_CAP) {
  const text = String(value || '').trim();
  if (text.length <= cap) return text;
  return text.slice(0, cap).trimEnd();
}

function stripUtm(url) {
  try {
    const parsed = new URL(url);
    for (const key of UTM_KEYS) parsed.searchParams.delete(key);
    const next = parsed.toString();
    return next.endsWith('?') ? next.slice(0, -1) : next;
  } catch {
    return url;
  }
}

function crystalLinks(crystals, cap = BREVO_FIELD_CAP) {
  const urls = (crystals || [])
    .map((crystal) => String(crystal?.shopeeUrl || '').trim())
    .filter(Boolean);
  const withUtm = urls.join('\n');
  if (withUtm.length <= cap) return withUtm;
  return capField(urls.map(stripUtm).join('\n'), cap);
}

function crystalNamesWithPrices(crystals) {
  return (crystals || [])
    .map((crystal) => {
      const name = String(crystal?.name || '').trim();
      if (!name) return '';
      const price = String(crystal?.price || '').trim();
      return price ? `${name} (${price})` : name;
    })
    .filter(Boolean)
    .join(', ');
}

function reflectiveSummary(payload) {
  const reading = payload?.reading || {};
  const reflective = [reading.headline, reading.reflection, reading.whyThese]
    .filter(Boolean)
    .join('\n\n');
  if (reflective) return reflective;
  return String(payload?.summaryText || '');
}

export function buildBrevoFormFields(email, payload = {}) {
  return {
    EMAIL: String(email || '').trim(),
    QUIZ_SUMMARY: capField(reflectiveSummary(payload)),
    QUIZ_CRYSTALS: capField(crystalNamesWithPrices(payload.crystals)),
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
