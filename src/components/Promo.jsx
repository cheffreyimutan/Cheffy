import { useState } from 'react';
import { promo, isPromoEligible } from '../config/promo';
import { shopeeUrl, withUtm } from '../data';
import { track } from '../analytics';
import { Ic } from './Icons';

async function writeClipboard(code) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(code);
      return;
    }
  } catch {
    // Fall through to the legacy copy path (non-secure origins, denied permission).
  }
  const field = document.createElement('textarea');
  field.value = code;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.left = '-9999px';
  document.body.appendChild(field);
  field.select();
  document.execCommand('copy');
  field.remove();
}

export function PromoCodeButton({ placement, productName, className = '' }) {
  const [copied, setCopied] = useState(false);
  if (!promo.enabled || !promo.code) return null;

  async function onCopy() {
    await writeClipboard(promo.code);
    track('promo_code_copy', {
      promo_code: promo.code,
      placement,
      product_name: productName,
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <button
      type="button"
      className={`promo-copy${className ? ` ${className}` : ''}`}
      onClick={onCopy}
      aria-label={`Copy voucher code ${promo.code}`}
    >
      {copied ? 'Copied' : 'Copy code'}
    </button>
  );
}

export function PromoBar() {
  if (!promo.enabled || !promo.code) return null;
  const shopUrl = withUtm(shopeeUrl, 'promo_bar');
  return (
    <div className="promo-bar">
      <p className="promo-bar__headline">{promo.headline}</p>
      <div className="promo-bar__actions">
        <span className="promo-bar__code">{promo.code}</span>
        <PromoCodeButton placement="promo_bar" />
        <a
          className="promo-bar__shop"
          href={shopUrl}
          target="_blank"
          rel="noopener"
          data-platform="shopee"
          data-placement="promo_bar"
        >
          Shop on Shopee <Ic.arrow width="15" height="15" />
        </a>
      </div>
      <p className="promo-bar__note">{promo.footnote}</p>
    </div>
  );
}

export function PromoProductCallout({ product }) {
  if (!isPromoEligible(product)) return null;
  return (
    <div className="promo-callout">
      <p className="promo-callout__offer">
        <b>{promo.offer}</b> with code <b>{promo.code}</b>
      </p>
      <PromoCodeButton placement="product_card" productName={product.name} />
      <p className="promo-callout__note">{promo.footnote}</p>
    </div>
  );
}

export function PromoVoucherCard({ placement = 'quiz_result', utmContent = 'quiz_result' }) {
  if (!promo.enabled || !promo.code) return null;
  const shopUrl = withUtm(shopeeUrl, utmContent);
  return (
    <aside className="promo-card">
      <p className="eyebrow" style={{ color: 'var(--gold-dim)' }}>✦ Website exclusive</p>
      <h2 className="promo-card__title">{promo.headline}</h2>
      <p className="promo-card__sub">{promo.subtext}</p>
      <div className="promo-card__row">
        <span className="promo-bar__code">{promo.code}</span>
        <PromoCodeButton placement={placement} />
        <a
          className="btn btn--neon btn--sm"
          href={shopUrl}
          target="_blank"
          rel="noopener"
          data-platform="shopee"
          data-placement={placement}
          style={{ textDecoration: 'none' }}
        >
          Shop on Shopee <Ic.arrow width="15" height="15" />
        </a>
      </div>
      <p className="promo-callout__note">{promo.footnote}</p>
    </aside>
  );
}
