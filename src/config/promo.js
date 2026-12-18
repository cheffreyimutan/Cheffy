// Website-exclusive Shopee voucher.
// Product Manager confirmed this private code on Dec 18, 2026.
// Claimable only by entering the code at Shopee checkout (200 redemptions).
// Eligible on most in-stock crystals. Excludes Lucky Red Pouch and
// thin-margin gravel SKUs — see isPromoEligible().

export const promo = {
  enabled: true,
  code: 'CHEFWEB20',
  offer: '₱20 OFF',
  discountValue: 20,
  minSpend: '₱199',
  minSpendValue: 199,
  starts: 'Dec 18, 2026',
  expiry: 'Feb 16, 2027',
  validFrom: '2026-12-18',
  validThrough: '2027-02-16',
  redemptions: 200,
  headline: 'Website Exclusive: Use code CHEFWEB20 on Shopee for ₱20 OFF (min. ₱199 spend)',
  subtext: 'Private Shopee voucher — enter the code at checkout. 200 redemptions.',
  footnote: 'Valid on select crystals, min. ₱199 spend, until Feb 16, 2027.',
  excludes: 'Lucky Red Pouch and thin-margin gravel SKUs',
};

export function isPromoEligible(product) {
  if (!promo.enabled || !promo.code || !product) return false;
  const hay = `${product.name || ''} ${product.handle || ''} ${product.blurb || ''} ${product.shopeePath || ''} ${product.cat || ''}`.toLowerCase();
  if (hay.includes('gravel')) return false;
  if (hay.includes('lucky red pouch')) return false;
  if (product.stock === 'Sold out') return false;
  return true;
}
