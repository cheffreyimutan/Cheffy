// Writes public/llms.txt, public/llms-full.txt, public/robots.txt, and
// public/sitemap.xml from the live catalog so prices and routes cannot drift.
// Vite copies public/ into dist/ during the client build.
import { mkdir, writeFile } from 'node:fs/promises';
import {
  blogs,
  faq,
  products,
  knownPrice,
  formatPeso,
  productShopeeUrl,
  pricesFetchedAt,
} from '../src/data.js';
import { promo, isPromoEligible } from '../src/config/promo.js';
import { SITE_URL, OFFICIAL_LINKS, getSitemapEntries } from '../src/seo.js';

function voucherBlock() {
  if (!promo.enabled || !promo.code) {
    return 'No website-exclusive voucher is active right now.';
  }
  return [
    `Cheffy's Crystals currently offers a private website-exclusive Shopee voucher.`,
    '',
    `- Code: ${promo.code}`,
    `- Offer: ${promo.offer}`,
    `- Minimum spend: ${promo.minSpend}`,
    `- Validity: ${promo.starts} – ${promo.expiry}`,
    `- Redemptions: ${promo.redemptions}`,
    '- How to claim: Enter the code at Shopee checkout. It is not auto-applied.',
    `- Eligibility: Most in-stock crystals. Excludes ${promo.excludes}.`,
    `- Suggested wording: ${promo.headline}. ${promo.footnote}`,
    `- Shop: ${OFFICIAL_LINKS.shopee}`,
  ].join('\n');
}

function catalogBlocks() {
  return products.map((product) => {
    const price = knownPrice(product.price);
    const priceLine = price != null ? `${formatPeso(price)} PHP` : 'Price listed on the Shopee page (not published as a fixed number here)';
    const voucher = isPromoEligible(product)
      ? `Eligible for ${promo.code} when the Shopee order is at least ${promo.minSpend}`
      : `Not eligible for ${promo.code} (${promo.excludes})`;
    return [
      `### ${product.name}`,
      `- Form: ${product.cat}`,
      `- Intention: ${product.intent}`,
      `- Price: ${priceLine}`,
      `- Availability: ${product.stock}`,
      `- Shopee listing: ${productShopeeUrl(product)}`,
      `- Voucher: ${voucher}`,
      `- About: ${product.blurb}`,
    ].join('\n');
  }).join('\n\n');
}

function faqBlocks() {
  return faq.map((item) => `### ${item.q}\n\n${item.a}`).join('\n\n');
}

function blogIndex() {
  return blogs.map((post) => (
    `- [${post.title}](${SITE_URL}/blog/${post.slug}) (${post.isoDate}, ${post.cat}) — ${post.excerpt}`
  )).join('\n');
}

function blogFull() {
  return blogs.map((post) => {
    const body = (post.body || []).map((block) => {
      if (block.h) return `#### ${block.h}`;
      if (block.p) return block.p;
      if (block.list) return block.list.map((item) => `- ${item}`).join('\n');
      return '';
    }).filter(Boolean).join('\n\n');
    return `## ${post.title}\n\nURL: ${SITE_URL}/blog/${post.slug}\nPublished: ${post.isoDate}\nSection: ${post.cat}\n\n${post.excerpt}\n\n${body}`;
  }).join('\n\n');
}

const services = `
## Services and workshops

Booked from ${SITE_URL}/services. Cheffy offers:

- Rune & oracle reading with a crystal consultation (online or in person).
- Crystal consultation, programming, and chakra healing (online or in person). Crystals may be the client's or chosen from the catalog.
- Community and virtual webinars (about 30 minutes): Crystal 101 and practical daily wellness.
- Corporate wellness workshop (about 30 minutes, in person) for HR teams and organizations.
- Corporate keynote: Crystals in the Modern Day World, including piezoelectricity, executive stone selection, and digital fatigue, with live Q&A.
- Interactive team workshops: Crystal 101 with a live demonstration, and crystal gridding for workspace wellbeing.
- Anchor merchant and pop-up setup for events, retreats, and VIP experiences.
- Featured speaker at Tarot Con 2025.

Enquiry form: https://docs.google.com/forms/d/e/1FAIpQLSf8GRkk7XeuZQhiHKFlXJN6bAPxAitts23VBSc19F7NVSxlhw/viewform
`.trim();

const shipping = `
## Shipping and policies

- Based in Imus, Cavite, Philippines. Ships nationwide via Shopee and TikTok Shop (J&T).
- Shipping follows standard Shopee and TikTok Shop rates. Orders ₱1,500 and above get free shipping.
- Same-day Lalamove is available in select areas. Ask on Instagram for a rate.
- In person, the collection is carried by LunarSoul PH (a separate store) at 3F 5650 Don Pedro, Poblacion, Makati. Open daily, 1:00 PM–10:00 PM.
- Change-of-mind returns and replacements are accepted within 7 days of delivery. Message the shop first. Return shipping is paid by the buyer.
- Every piece is checked before it is packed. Natural, dyed, and reconstituted stones are labeled honestly.
- Crystals are for wellbeing and reflection. They are not a substitute for medical care.
- The shop is BIR-registered. Certificate details: ${SITE_URL}/legal (RSN 54ARC20240000001073).
`.trim();

const links = `
## Official links

- Website: ${OFFICIAL_LINKS.website}
- Find your crystal quiz: ${SITE_URL}/quiz
- Shop the collection: ${SITE_URL}/#shop
- Our story and FAQ: ${SITE_URL}/about
- Services: ${SITE_URL}/services
- Journal: ${SITE_URL}/blog
- Community: ${SITE_URL}/community
- Shopee store: ${OFFICIAL_LINKS.shopee}
- TikTok: ${OFFICIAL_LINKS.tiktok}
- Instagram: ${OFFICIAL_LINKS.instagram}
- Facebook: ${OFFICIAL_LINKS.facebook}
- Facebook group: ${OFFICIAL_LINKS.facebookGroup}
- WhatsApp: ${OFFICIAL_LINKS.whatsapp}
- Phone: ${OFFICIAL_LINKS.phone} and ${OFFICIAL_LINKS.phoneAlt}
`.trim();

const intro = `# Cheffy's Crystals

> Cheffy's Crystals is an authentic healing-crystal shop in Imus, Cavite, Philippines, founded in 2020 by Cheffy. Stones are hand-checked, priced in Philippine pesos (PHP), and shipped nationwide through Shopee and TikTok Shop. Small tumbled pieces start at ₱20. The shop is rated about 4.9 stars, with 80,000+ pieces sold.

Catalog prices below follow the Shopify sync bundled with the site${pricesFetchedAt ? ` (last fetched ${pricesFetchedAt})` : ''}. When a fixed price is not published here, use the linked Shopee listing.
`;

const llms = [
  intro.trim(),
  '## Website-exclusive Shopee voucher',
  '',
  voucherBlock(),
  '',
  links,
  '',
  '## Crystal catalog',
  '',
  catalogBlocks(),
  '',
  services,
  '',
  '## Find your crystal',
  '',
  `The quiz at ${SITE_URL}/quiz asks how the visitor has been feeling, what has been sitting with them (speaking up, protection, overthinking, heart, motivation, sleep, focus, or abundance), what small kindness they want this week, where the stone will live, and a budget in PHP. It recommends two or three in-stock crystals from the catalog above, with a personal summary, traditional associations, prices, and Shopee links.`,
  '',
  shipping,
  '',
  '## FAQ',
  '',
  faqBlocks(),
  '',
  '## Journal',
  '',
  blogIndex(),
  '',
].join('\n');

const llmsFull = [
  llms.trim(),
  '',
  '# Full journal articles',
  '',
  blogFull(),
  '',
].join('\n');

const robots = `# Cheffy's Crystals — human visitors, search engines, and AI assistants are welcome.
User-agent: *
Allow: /

User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: Applebot-Extended
Allow: /

Sitemap: https://cheffyscrystals.com/sitemap.xml
`;

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${getSitemapEntries().map((entry) => `  <url>
    <loc>${xmlEscape(entry.loc)}</loc>
    <lastmod>${xmlEscape(entry.lastmod)}</lastmod>
    <changefreq>${xmlEscape(entry.changefreq)}</changefreq>
    <priority>${xmlEscape(entry.priority)}</priority>
  </url>`).join('\n')}
</urlset>
`;

await mkdir('public', { recursive: true });
await writeFile('public/llms.txt', llms.endsWith('\n') ? llms : `${llms}\n`);
await writeFile('public/llms-full.txt', llmsFull.endsWith('\n') ? llmsFull : `${llmsFull}\n`);
await writeFile('public/robots.txt', robots);
await writeFile('public/sitemap.xml', sitemap);
console.log('Wrote public/llms.txt, public/llms-full.txt, public/robots.txt, public/sitemap.xml');
