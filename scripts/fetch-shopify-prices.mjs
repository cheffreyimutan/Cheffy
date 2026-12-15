// Build-time fetch of real price/availability for the curated product cards.
// Uses only public, unauthenticated Shopify endpoints (no Storefront API token
// is available to this project) so it can run unattended on every deploy.
//
// shop.cheffyscrystals.com has been returning 404 since ~Sep 2026. A failed
// fetch must not fail the build and must not replace src/generated/live-products.json
// with an empty catalog — existing prices stay until a fetch actually succeeds.
import { readFile, writeFile, mkdir, rename } from 'node:fs/promises';
import { products } from '../src/data.js';

const STORE = 'https://shop.cheffyscrystals.com';
const OUT_DIR = new URL('../src/generated/', import.meta.url);
const OUT_FILE = new URL('live-products.json', OUT_DIR);
const TIMEOUT_MS = 12000;

async function readExisting() {
  try {
    const data = JSON.parse(await readFile(OUT_FILE, 'utf8'));
    if (!data || typeof data.products !== 'object' || data.products === null || Array.isArray(data.products)) {
      throw new Error('products is not an object');
    }
    return data;
  } catch (err) {
    console.warn(`Could not read existing live prices (${err.message}) — starting from an empty catalog`);
    return { fetchedAt: null, products: {} };
  }
}

async function fetchProduct(handle) {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  const [jsonRes, pageRes] = await Promise.all([
    fetch(`${STORE}/products/${handle}.json`, { signal }),
    fetch(`${STORE}/products/${handle}`, { signal }),
  ]);

  if (!jsonRes.ok) throw new Error(`product JSON ${jsonRes.status}`);
  const { product } = await jsonRes.json();
  if (!product?.variants?.length) throw new Error('no variants');

  const prices = product.variants.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
  if (!prices.length) throw new Error('no usable price');
  const compareAtPrices = product.variants
    .map((v) => (v.compare_at_price ? Number(v.compare_at_price) : null))
    .filter((v) => v !== null && Number.isFinite(v));

  const price = Math.min(...prices);
  const highestCompareAt = compareAtPrices.length ? Math.max(...compareAtPrices) : null;
  const was = highestCompareAt && highestCompareAt > price ? highestCompareAt : null;

  // The public product JSON doesn't expose live availability. The rendered
  // page does, via the disabled attribute on the real add-to-cart button.
  let stock = 'In stock';
  if (pageRes.ok) {
    const html = await pageRes.text();
    const buttonMatch = html.match(/id="ProductSubmitButton-[^"]*"[^>]*>/);
    if (buttonMatch && buttonMatch[0].includes('disabled')) stock = 'Sold out';
  }

  return { handle, price, was, stock };
}

async function main() {
  const existing = await readExisting();
  const results = { ...existing.products };
  const errors = [];
  let fetched = 0;
  const withHandle = products.filter((p) => p.handle);

  for (const p of withHandle) {
    try {
      results[p.handle] = await fetchProduct(p.handle);
      fetched++;
      console.log(`✓ ${p.handle}: ₱${results[p.handle].price} (${results[p.handle].stock})`);
    } catch (err) {
      errors.push(`${p.handle}: ${err.message}`);
      const kept = existing.products[p.handle];
      console.warn(`✗ ${p.handle}: ${err.message} — ${kept ? `keeping ₱${kept.price}` : 'no saved price'}`);
    }
  }

  if (fetched === 0) {
    console.warn(`\nNo live prices fetched (${errors.length} failed). Leaving src/generated/live-products.json unchanged.`);
    return;
  }

  await mkdir(OUT_DIR, { recursive: true });
  const tmp = new URL('live-products.json.tmp', OUT_DIR);
  await writeFile(
    tmp,
    JSON.stringify({ fetchedAt: new Date().toISOString(), products: results }, null, 2) + '\n',
  );
  await rename(tmp, OUT_FILE);

  console.log(`\nWrote ${Object.keys(results).length} prices (${fetched} freshly fetched) to src/generated/live-products.json`);
  if (errors.length) console.warn(`${errors.length} product(s) kept their previous price:\n  ${errors.join('\n  ')}`);
}

main().catch((err) => {
  // Never fail the build over this — static data.js values and the existing
  // live-products.json are a safe fallback.
  console.error('fetch-shopify-prices failed entirely, continuing with existing prices:', err);
});
