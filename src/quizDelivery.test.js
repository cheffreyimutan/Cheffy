import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BREVO_FIELD_CAP,
  brevoAjaxActionUrl,
  buildBrevoFormFields,
  encodeBrevoFormBody,
  postBrevoForm,
} from './quizBrevoForm.js';

const payload = {
  summaryText: 'We heard you.\n\nYour mind won\'t quiet down.\n\nAmethyst lined up most closely.',
  reading: {
    headline: 'We heard you.',
    reflection: 'Your mind won\'t quiet down.',
    whyThese: 'Amethyst lined up most closely.',
  },
  crystals: [
    {
      name: 'Amethyst Tumbled',
      price: '₱80',
      shopeeUrl: 'https://shopee.ph/product/1?utm_source=cheffyscrystals_site&utm_medium=referral&utm_campaign=site_navigation&utm_content=quiz_result_amethyst',
    },
    {
      name: 'Clear Quartz',
      price: '₱50',
      shopeeUrl: 'https://shopee.ph/product/2?utm_source=cheffyscrystals_site&utm_medium=referral&utm_campaign=site_navigation&utm_content=quiz_result_quartz',
    },
  ],
};

describe('buildBrevoFormFields', () => {
  it('maps the quiz payload onto the Brevo hosted form fields', () => {
    const fields = buildBrevoFormFields('seeker@example.com', payload);
    assert.equal(fields.EMAIL, 'seeker@example.com');
    assert.equal(
      fields.QUIZ_SUMMARY,
      'We heard you.\n\nYour mind won\'t quiet down.\n\nAmethyst lined up most closely.',
    );
    assert.equal(fields.QUIZ_CRYSTALS, 'Amethyst Tumbled (₱80), Clear Quartz (₱50)');
    assert.equal(
      fields.QUIZ_LINKS,
      `${payload.crystals[0].shopeeUrl}\n${payload.crystals[1].shopeeUrl}`,
    );
    assert.equal(fields.email_address_check, '');
    assert.equal(fields.locale, 'en');
  });

  it('caps long fields at 1000 characters without stripping short UTM links', () => {
    const longSummary = 'A'.repeat(BREVO_FIELD_CAP + 40);
    const fields = buildBrevoFormFields('seeker@example.com', {
      ...payload,
      reading: { headline: longSummary, reflection: '', whyThese: '' },
      summaryText: longSummary,
    });
    assert.equal(fields.QUIZ_SUMMARY.length, BREVO_FIELD_CAP);
    assert.match(fields.QUIZ_LINKS, /utm_source=cheffyscrystals_site/);
  });

  it('strips UTM params only when QUIZ_LINKS would exceed the cap', () => {
    const longPath = `https://shopee.ph/${'x'.repeat(480)}`;
    const fields = buildBrevoFormFields('seeker@example.com', {
      summaryText: 'Summary',
      crystals: [
        {
          name: 'One',
          price: '₱10',
          shopeeUrl: `${longPath}?utm_source=cheffyscrystals_site&utm_content=quiz_result_one`,
        },
        {
          name: 'Two',
          price: '₱20',
          shopeeUrl: `${longPath}?utm_source=cheffyscrystals_site&utm_content=quiz_result_two`,
        },
      ],
    });
    assert.ok(fields.QUIZ_LINKS.length <= BREVO_FIELD_CAP);
    assert.equal(fields.QUIZ_LINKS.includes('utm_'), false);
    assert.match(fields.QUIZ_LINKS, /https:\/\/shopee\.ph\/x+/);
  });

  it('encodes a multipart FormData body with the honeypot left empty', () => {
    const body = encodeBrevoFormBody(buildBrevoFormFields('seeker@example.com', payload));
    assert.equal(body instanceof FormData, true);
    assert.equal(body.get('EMAIL'), 'seeker@example.com');
    assert.equal(body.get('email_address_check'), '');
    assert.equal(body.get('locale'), 'en');
    assert.equal(body.get('QUIZ_CRYSTALS'), 'Amethyst Tumbled (₱80), Clear Quartz (₱50)');
  });
});

describe('brevoAjaxActionUrl', () => {
  it('appends isAjax=1 when the action URL has no query string', () => {
    assert.equal(
      brevoAjaxActionUrl('https://example.test/serve/form-id'),
      'https://example.test/serve/form-id?isAjax=1',
    );
  });

  it('adds isAjax=1 when the configured URL already has a query string', () => {
    assert.equal(
      brevoAjaxActionUrl('https://example.test/serve/form-id?foo=bar'),
      'https://example.test/serve/form-id?foo=bar&isAjax=1',
    );
  });

  it('does not duplicate isAjax when it is already present', () => {
    assert.equal(
      brevoAjaxActionUrl('https://example.test/serve/form-id?isAjax=1'),
      'https://example.test/serve/form-id?isAjax=1',
    );
  });
});

describe('postBrevoForm', () => {
  it('POSTs once with no-cors and treats a resolved fetch as success', async () => {
    const calls = [];
    const fetchImpl = async (url, options) => {
      calls.push({ url, options });
      return { type: 'opaque' };
    };
    const fields = buildBrevoFormFields('seeker@example.com', payload);
    const result = await postBrevoForm('https://example.test/form', fields, fetchImpl);
    assert.equal(result.ok, true);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, 'https://example.test/form?isAjax=1');
    assert.equal(calls[0].options.method, 'POST');
    assert.equal(calls[0].options.mode, 'no-cors');
    assert.equal(calls[0].options.body instanceof FormData, true);
    assert.equal(calls[0].options.body.get('EMAIL'), 'seeker@example.com');
    assert.equal(
      calls[0].options.body.get('QUIZ_SUMMARY'),
      'We heard you.\n\nYour mind won\'t quiet down.\n\nAmethyst lined up most closely.',
    );
    assert.equal(calls[0].options.body.get('email_address_check'), '');
    assert.equal(calls[0].options.body.get('locale'), 'en');
  });

  it('treats a rejected fetch as an error', async () => {
    await assert.rejects(
      () => postBrevoForm('https://example.test/form', buildBrevoFormFields('seeker@example.com', payload), async () => {
        throw new Error('network down');
      }),
      (err) => err.code === 'request_failed',
    );
  });
});
