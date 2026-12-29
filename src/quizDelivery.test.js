import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BREVO_FIELD_CAP,
  brevoAjaxActionUrl,
  buildBrevoFormFields,
  compactShopeeUrl,
  encodeBrevoFormBody,
  postBrevoForm,
} from './quizBrevoForm.js';

const payload = {
  summaryText: 'We heard you.\n\nYour mind won\'t quiet down.\n\nAmethyst lined up most closely.',
  reading: {
    headline: 'We heard you.',
    reflection: 'Your mind won\'t quiet down. The day ends, and the thoughts keep going.',
    whyThese: 'Amethyst lined up most closely.',
  },
  crystals: [
    {
      name: 'Amethyst',
      price: '₱50',
      shopeeUrl: 'https://shopee.ph/CHEFFY-Amethyst-Tumbled-Crystals-Gemstones-i.1496634.40609185701?utm_source=cheffyscrystals_site&utm_medium=referral&utm_campaign=site_navigation&utm_content=quiz_result_amethyst',
    },
    {
      name: 'Clear Quartz',
      price: '₱30',
      shopeeUrl: 'https://shopee.ph/CHEFFY-Clear-Quartz-Crystal-Gemstone-Tumbled-i.1496634.14894628565?utm_source=cheffyscrystals_site&utm_medium=referral&utm_campaign=site_navigation&utm_content=quiz_result_quartz',
    },
  ],
};

function assertBrevoField(value) {
  assert.equal(typeof value, 'string');
  assert.ok(value.length <= BREVO_FIELD_CAP, `${value} exceeds ${BREVO_FIELD_CAP}`);
  assert.equal(value.includes('\n'), false);
  assert.equal(value.includes('\r'), false);
}

describe('buildBrevoFormFields', () => {
  it('maps the quiz payload onto short single-line Brevo fields', () => {
    const fields = buildBrevoFormFields('seeker@example.com', payload);
    assert.equal(fields.EMAIL, 'seeker@example.com');
    assert.equal(fields.QUIZ_SUMMARY, 'We heard you. Your mind won\'t quiet down.');
    assert.equal(fields.QUIZ_CRYSTALS, 'Amethyst (₱50), Clear Quartz (₱30)');
    assert.equal(
      fields.QUIZ_LINKS,
      'https://shopee.ph/product/1496634/40609185701 https://shopee.ph/product/1496634/14894628565',
    );
    assert.equal(fields.email_address_check, '');
    assert.equal(fields.locale, 'en');
    for (const value of Object.values(fields)) assertBrevoField(value);
  });

  it('trims a long summary at a word boundary with an ellipsis', () => {
    const longReflection = `${'Quiet '.repeat(50)}mind.`;
    const fields = buildBrevoFormFields('seeker@example.com', {
      ...payload,
      reading: { headline: 'We heard you.', reflection: longReflection, whyThese: '' },
    });
    assert.ok(fields.QUIZ_SUMMARY.length <= BREVO_FIELD_CAP);
    assert.match(fields.QUIZ_SUMMARY, /\.\.\.$/);
    assert.equal(fields.QUIZ_SUMMARY.includes('\n'), false);
  });

  it('keeps whole compact Shopee URLs and drops any that would exceed 200 characters', () => {
    const crystals = Array.from({ length: 8 }, (_, index) => ({
      name: `Stone ${index + 1}`,
      price: '₱50',
      shopeeUrl: `https://shopee.ph/product/1496634/${10000000000 + index}?utm_source=cheffyscrystals_site`,
    }));
    const fields = buildBrevoFormFields('seeker@example.com', { ...payload, crystals });
    assert.ok(fields.QUIZ_LINKS.length <= BREVO_FIELD_CAP);
    assert.equal(fields.QUIZ_LINKS.includes('utm_'), false);
    assert.equal(fields.QUIZ_LINKS.includes('\n'), false);
    for (const url of fields.QUIZ_LINKS.split(' ')) {
      assert.match(url, /^https:\/\/shopee\.ph\/product\/1496634\/\d+$/);
    }
  });

  it('encodes a multipart FormData body with the honeypot left empty', () => {
    const body = encodeBrevoFormBody(buildBrevoFormFields('seeker@example.com', payload));
    assert.equal(body instanceof FormData, true);
    assert.equal(body.get('EMAIL'), 'seeker@example.com');
    assert.equal(body.get('email_address_check'), '');
    assert.equal(body.get('locale'), 'en');
    assert.equal(body.get('QUIZ_CRYSTALS'), 'Amethyst (₱50), Clear Quartz (₱30)');
    for (const key of ['EMAIL', 'QUIZ_SUMMARY', 'QUIZ_CRYSTALS', 'QUIZ_LINKS', 'email_address_check', 'locale']) {
      assertBrevoField(String(body.get(key) ?? ''));
    }
  });
});

describe('compactShopeeUrl', () => {
  it('strips query params and uses the shop and item ids', () => {
    assert.equal(
      compactShopeeUrl('https://shopee.ph/CHEFFY-Lapis-Lazuli-Gemstone-Crystals-i.1496634.24618259728?utm_source=cheffyscrystals_site'),
      'https://shopee.ph/product/1496634/24618259728',
    );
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
    assert.equal(calls[0].options.body.get('QUIZ_SUMMARY'), 'We heard you. Your mind won\'t quiet down.');
    assert.equal(calls[0].options.body.get('email_address_check'), '');
    assert.equal(calls[0].options.body.get('locale'), 'en');
    assert.ok(String(calls[0].options.body.get('QUIZ_SUMMARY')).length <= BREVO_FIELD_CAP);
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
