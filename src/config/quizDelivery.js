// Quiz result email + mailing-list subscribe.
// Production defaults live here so Render does not need dashboard env vars,
// the same pattern src/analytics.js uses for the GA measurement id. A VITE_*
// override still wins when it is set at build time. Never put a private API
// secret in a VITE_ variable — those values ship in the browser bundle.

export const PRODUCTION_QUIZ_PROVIDER = 'brevo-form';

// Public hosted-form action URL. One POST adds the contact to the list and
// starts the Brevo automation that emails the quiz results.
export const PRODUCTION_BREVO_FORM_ACTION =
  'https://c15639ba.sibforms.com/serve/MUIFAHbVOtLdWq-t7peN1oLa-h7BDU0t-clNQw3BgxhG06qmJfI1wvl05eu7TgyLaSf0JJphaq-XD2BbdMW9UAxGhditTEsmqJ39YXn07Zam-q_DOXfKfvFbFLYs21IVw-pryLtP1ezPz5EAfDfbv3_S0sfb95o3SAnESXik4AZZ71Rl1EdfHkx_JP4U4mnDOBqc3mUb9tfam-8LxQ==';

function readEnv(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function isLocalHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function resolveProviders(emailOverride, listOverride) {
  if (emailOverride || listOverride) {
    return {
      emailProvider: emailOverride || listOverride,
      listProvider: listOverride || emailOverride,
    };
  }
  return {
    emailProvider: PRODUCTION_QUIZ_PROVIDER,
    listProvider: PRODUCTION_QUIZ_PROVIDER,
  };
}

function resolveEndpoint(override, provider) {
  if (override) return override;
  if (provider === 'brevo-form') return PRODUCTION_BREVO_FORM_ACTION;
  return '';
}

const { emailProvider, listProvider } = resolveProviders(
  readEnv(import.meta.env.VITE_QUIZ_EMAIL_PROVIDER),
  readEnv(import.meta.env.VITE_QUIZ_LIST_PROVIDER),
);

export const quizDelivery = {
  emailProvider,
  listProvider,
  emailEndpoint: resolveEndpoint(readEnv(import.meta.env.VITE_QUIZ_EMAIL_ENDPOINT), emailProvider),
  listEndpoint: resolveEndpoint(readEnv(import.meta.env.VITE_QUIZ_LIST_ENDPOINT), listProvider),
  emailPublicKey: readEnv(import.meta.env.VITE_QUIZ_EMAIL_PUBLIC_KEY),
  listPublicKey: readEnv(import.meta.env.VITE_QUIZ_LIST_PUBLIC_KEY),
};

function providerReady(provider, endpoint) {
  if (!provider) return false;
  // Preview never sends mail. It only exists so the form can be checked locally.
  if (provider === 'preview') return isLocalHost();
  if (provider === 'http') return Boolean(endpoint);
  if (provider === 'brevo-form') return Boolean(endpoint);
  return false;
}

export function usesCombinedBrevoForm() {
  return (
    quizDelivery.emailProvider === 'brevo-form'
    || quizDelivery.listProvider === 'brevo-form'
  );
}

export function brevoFormAction() {
  if (quizDelivery.emailProvider === 'brevo-form' && quizDelivery.emailEndpoint) {
    return quizDelivery.emailEndpoint;
  }
  if (quizDelivery.listProvider === 'brevo-form' && quizDelivery.listEndpoint) {
    return quizDelivery.listEndpoint;
  }
  return '';
}

export function isQuizDeliveryConfigured() {
  if (usesCombinedBrevoForm()) {
    return Boolean(brevoFormAction());
  }
  return (
    providerReady(quizDelivery.emailProvider, quizDelivery.emailEndpoint)
    && providerReady(quizDelivery.listProvider, quizDelivery.listEndpoint)
  );
}
