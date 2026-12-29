# Cheffy's Crystals

Static marketing site for [cheffyscrystals.com](https://cheffyscrystals.com), built with React 19 and Vite and hosted on Render.

## Scripts

```bash
npm install
npm run dev      # local Vite server
npm run build    # discovery files, client bundle, SSR bundle, prerender
npm run preview  # serve the production build
npm test         # quiz email / Brevo form unit tests
npm run lint
```

Render builds with `npm install && npm run fetch:shopify && npm run build`. Dashboard env vars are optional: production IDs and endpoints live in code and can still be overridden at build time.

## Analytics

GA4 uses `G-0GRF26KCY2` in production unless `VITE_GA_MEASUREMENT_ID` is set. Local `vite` stays off so development traffic does not hit the production property. See `src/analytics.js`.

## Quiz result email

The Find Your Crystal results screen can email the personal summary and add the address to the mailing list. The disclaimer and Privacy link stay on the form. Analytics events are `quiz_email_submit`, `quiz_email_success`, and `quiz_email_error`, with no email address or other PII.

### Production default: Brevo hosted form

`src/config/quizDelivery.js` defaults both sides to provider `brevo-form` and this public form action:

`https://c15639ba.sibforms.com/serve/MUIFAHbVOtLdWq-t7peN1oLa-h7BDU0t-clNQw3BgxhG06qmJfI1wvl05eu7TgyLaSf0JJphaq-XD2BbdMW9UAxGhditTEsmqJ39YXn07Zam-q_DOXfKfvFbFLYs21IVw-pryLtP1ezPz5EAfDfbv3_S0sfb95o3SAnESXik4AZZ71Rl1EdfHkx_JP4U4mnDOBqc3mUb9tfam-8LxQ==`

One browser POST (multipart `FormData`, `mode: 'no-cors'`) goes to the form action with `?isAjax=1`, matching Brevo's own sib-form script. If the configured action already has a query string, `isAjax=1` is added to it. The POST sends:

| Field | Value |
| --- | --- |
| `EMAIL` | The address from the form |
| `QUIZ_SUMMARY` | Headline plus one short reflection sentence, plain text |
| `QUIZ_CRYSTALS` | Recommended crystal names with prices, comma-separated |
| `QUIZ_LINKS` | Compact Shopee URLs (`https://shopee.ph/product/<shopid>/<itemid>`), space-separated |
| `email_address_check` | Empty honeypot |
| `locale` | `en` |

Brevo form inputs have `maxlength=200`, and the hosted form rejects longer or multi-line values. Every field is therefore plain text, single line, and at most 200 characters. `QUIZ_SUMMARY` trims at a word boundary with an ellipsis when needed. `QUIZ_LINKS` strips query params and keeps whole URLs that fit. Brevo treats the list add as the trigger for the results-email automation, so this provider makes a single request.

Brevo's ajax endpoint returns JSON such as `{"success":true}`, but `no-cors` makes that response opaque. A resolved `fetch` is treated as success; a rejected `fetch` is treated as an error. A POST to the action URL without `isAjax=1` can return 200 without creating a contact.

### Env overrides

Set these at build time only when you need to replace the defaults. Empty values keep the production Brevo form.

| Variable | Purpose |
| --- | --- |
| `VITE_QUIZ_EMAIL_PROVIDER` | `brevo-form` (default), `http`, or `preview` |
| `VITE_QUIZ_LIST_PROVIDER` | Same values. Ignored as a second request when either side is `brevo-form` |
| `VITE_QUIZ_EMAIL_ENDPOINT` | Brevo form action, or the `http` email URL |
| `VITE_QUIZ_LIST_ENDPOINT` | Brevo form action, or the `http` list URL |
| `VITE_QUIZ_EMAIL_PUBLIC_KEY` | Optional public bearer token for the `http` email adapter |
| `VITE_QUIZ_LIST_PUBLIC_KEY` | Optional public bearer token for the `http` list adapter |

If you override one provider and leave the other empty, the empty side uses the same override. Set both to `http` to keep the JSON adapter: it still POSTs twice, once with `kind: "email"` and the quiz payload, then once with `kind: "list"`. `preview` never sends mail and only works on localhost.

Never put a private API secret in a `VITE_` variable.
