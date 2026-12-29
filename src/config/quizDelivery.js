// Quiz result email + mailing-list subscribe.
// The owner will choose providers next. Until both sides are configured,
// the results page hides the email form instead of showing a broken one.
//
// Vite inlines VITE_* values at build time, so a Render dashboard change
// needs a rebuild. Never put a private API secret in a VITE_ variable —
// those values ship in the browser bundle. Private keys belong on the
// provider or on a small server endpoint.

function readEnv(name) {
  const value = import.meta.env?.[name];
  return typeof value === 'string' ? value.trim() : '';
}

export const quizDelivery = {
  emailProvider: readEnv('VITE_QUIZ_EMAIL_PROVIDER'),
  listProvider: readEnv('VITE_QUIZ_LIST_PROVIDER'),
  emailEndpoint: readEnv('VITE_QUIZ_EMAIL_ENDPOINT'),
  listEndpoint: readEnv('VITE_QUIZ_LIST_ENDPOINT'),
  emailPublicKey: readEnv('VITE_QUIZ_EMAIL_PUBLIC_KEY'),
  listPublicKey: readEnv('VITE_QUIZ_LIST_PUBLIC_KEY'),
};

function isLocalPreviewHost() {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function providerReady(provider, endpoint) {
  if (!provider) return false;
  // Preview never sends mail. It only exists so the form can be checked locally.
  if (provider === 'preview') return isLocalPreviewHost();
  if (provider === 'http') return Boolean(endpoint);
  return false;
}

export function isQuizDeliveryConfigured() {
  return (
    providerReady(quizDelivery.emailProvider, quizDelivery.emailEndpoint)
    && providerReady(quizDelivery.listProvider, quizDelivery.listEndpoint)
  );
}
