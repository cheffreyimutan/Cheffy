import {
  quizDelivery,
  isQuizDeliveryConfigured,
  usesCombinedBrevoForm,
  brevoFormAction,
} from './config/quizDelivery';
import { buildBrevoFormFields, postBrevoForm } from './quizBrevoForm';

export { isQuizDeliveryConfigured };
export { buildBrevoFormFields, encodeBrevoFormBody, brevoAjaxActionUrl, BREVO_FIELD_CAP } from './quizBrevoForm';

function assertEmail(email) {
  const value = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    const error = new Error('invalid_email');
    error.code = 'invalid_email';
    throw error;
  }
  return value;
}

async function postJson(url, body, publicKey) {
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (publicKey) headers.Authorization = `Bearer ${publicKey}`;
  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const error = new Error('request_failed');
    error.code = 'request_failed';
    error.status = response.status;
    throw error;
  }
  return response;
}

async function sendWithProvider(kind, email, payload) {
  const provider = kind === 'email' ? quizDelivery.emailProvider : quizDelivery.listProvider;
  const endpoint = kind === 'email' ? quizDelivery.emailEndpoint : quizDelivery.listEndpoint;
  const publicKey = kind === 'email' ? quizDelivery.emailPublicKey : quizDelivery.listPublicKey;

  if (provider === 'preview') {
    await new Promise((resolve) => setTimeout(resolve, 250));
    return { ok: true, preview: true };
  }

  if (provider === 'http') {
    await postJson(endpoint, {
      kind,
      email,
      mailingList: true,
      source: 'quiz_result',
      ...payload,
    }, publicKey);
    return { ok: true };
  }

  if (provider === 'brevo-form') {
    await postBrevoForm(endpoint, buildBrevoFormFields(email, payload));
    return { ok: true };
  }

  const error = new Error('not_configured');
  error.code = 'not_configured';
  throw error;
}

export async function deliverQuizResults({ email, payload }) {
  if (!isQuizDeliveryConfigured()) {
    const error = new Error('not_configured');
    error.code = 'not_configured';
    throw error;
  }
  const cleanEmail = assertEmail(email);

  // Brevo hosted form: list add + results email happen in one automation.
  if (usesCombinedBrevoForm()) {
    try {
      await postBrevoForm(brevoFormAction(), buildBrevoFormFields(cleanEmail, payload));
    } catch (err) {
      if (!err.code) err.code = 'send_failed';
      throw err;
    }
    return { ok: true };
  }

  try {
    await sendWithProvider('email', cleanEmail, payload);
  } catch (err) {
    if (!err.code) err.code = 'send_failed';
    throw err;
  }
  try {
    await sendWithProvider('list', cleanEmail, {
      mailingList: true,
      source: 'quiz_result',
    });
  } catch (err) {
    err.code = err.code || 'list_failed';
    throw err;
  }
  return { ok: true };
}
