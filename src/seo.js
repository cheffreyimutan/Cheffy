import { blogs, faq, products, shopeeUrl, tiktokUrl, productShopeeUrl, knownPrice } from './data.js';
import { promo } from './config/promo.js';

export const SITE_URL = 'https://cheffyscrystals.com';

export function normalizePath(pathname) {
  if (!pathname) return '/';
  let path = String(pathname).split('?')[0].split('#')[0];
  if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
  return path || '/';
}

function availability(stock) {
  if (stock === 'Sold out') return 'https://schema.org/OutOfStock';
  if (stock === 'In stock') return 'https://schema.org/InStock';
  return 'https://schema.org/LimitedAvailability';
}

function productNode(p) {
  const price = knownPrice(p.price);
  const node = {
    '@type': 'Product',
    name: p.name,
    description: p.blurb,
    image: `${SITE_URL}${p.img}`,
    sku: p.id,
    category: p.cat,
    brand: { '@type': 'Brand', name: "Cheffy's Crystals" },
  };
  if (price != null) {
    node.offers = {
      '@type': 'Offer',
      price,
      priceCurrency: 'PHP',
      availability: availability(p.stock),
      url: productShopeeUrl(p),
      seller: { '@id': `${SITE_URL}/#organization` },
      availableAtOrFrom: { '@id': `${SITE_URL}/#lunarsoul-store` },
    };
  }
  return node;
}

function productList() {
  return {
    '@type': 'ItemList',
    name: 'Healing Crystals Philippines',
    description: "Hand-checked healing crystals from Cheffy's Crystals, priced in Philippine pesos, with Shopee listing links.",
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: productNode(p),
    })),
  };
}

export function voucherOffer() {
  if (!promo.enabled || !promo.code) return null;
  return {
    '@type': 'Offer',
    '@id': `${SITE_URL}/#voucher-${promo.code.toLowerCase()}`,
    name: `Website-exclusive Shopee voucher ${promo.code}`,
    description: `${promo.headline}. ${promo.footnote} Private voucher with ${promo.redemptions} redemptions, claimable only by entering the code at Shopee checkout. Excludes ${promo.excludes}.`,
    url: shopeeUrl,
    priceCurrency: 'PHP',
    discount: promo.discountValue,
    validFrom: promo.validFrom,
    validThrough: promo.validThrough,
    seller: { '@id': `${SITE_URL}/#organization` },
    eligibleTransactionVolume: {
      '@type': 'PriceSpecification',
      price: promo.minSpendValue,
      priceCurrency: 'PHP',
      minPrice: promo.minSpendValue,
    },
  };
}

function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function graph(...nodes) {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean),
  };
}

function blogPlain(post) {
  return (post.body || []).map((block) => {
    if (block.p) return block.p;
    if (block.h) return block.h;
    if (block.list) return block.list.join(' ');
    return '';
  }).filter(Boolean).join('\n\n');
}

function absImage(src) {
  if (!src) return `${SITE_URL}/assets/display-table.jpg`;
  if (src.startsWith('http')) return src;
  return `${SITE_URL}${src}`;
}

function makePage({
  path,
  title,
  description,
  image,
  imageAlt,
  ogType = 'website',
  jsonLd,
  changefreq = 'monthly',
  priority = '0.7',
  lastmod = '2026-12-18',
}) {
  const canonical = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    path,
    title,
    description,
    canonical,
    ogType,
    ogTitle: title,
    ogDescription: description,
    image: absImage(image),
    imageAlt: imageAlt || "Healing crystals from Cheffy's Crystals in the Philippines",
    jsonLd,
    changefreq,
    priority,
    lastmod,
  };
}

const HOME_DESCRIPTION = "Shop authentic healing crystals in the Philippines starting at ₱20. Hand-checked by Cheffy, shipped nationwide to Manila, Cebu, Davao and beyond. 4.9★ across Shopee & TikTok. 80k+ pieces sold. Order on Shopee or TikTok Shop, or visit us in person at LunarSoul PH in Makati.";
const ABOUT_DESCRIPTION = "Learn the story behind Cheffy's Crystals — an honest, affordable healing crystal shop in the Philippines started in 2020. Hand-checked stones, fair prices, nationwide shipping.";
const BLOG_DESCRIPTION = "Honest, beginner-friendly crystal guides written for real Filipino homes. Learn how to use, cleanse, and choose healing crystals. Written by Cheffy.";
const SERVICES_DESCRIPTION = "Book a 1:1 crystal consultation, rune & oracle reading, or corporate wellness keynote with Cheffy's Crystals. Featured speaker at Tarot Con 2025. Serving individuals and organizations across the Philippines.";
const COMMUNITY_DESCRIPTION = "Join the Cheffy's Crystals Facebook community — a warm space for Filipino crystal lovers. Get first dibs on restocks, ask Cheffy anything, and join exclusive giveaways.";
const LEGAL_DESCRIPTION = "Cheffy's Crystals is a BIR-registered business in the Philippines. View our BIR Certificate of Registration seal, business details, and a short privacy note for quiz emails and the mailing list.";
const QUIZ_DESCRIPTION = "Answer five personal questions about how you have been feeling and get 2–3 crystal matches from Cheffy's Crystals, with PHP prices, traditional meanings, and direct Shopee links.";

const STATIC_PAGES = [
  makePage({
    path: '/',
    title: "Cheffy's Crystals — Authentic Healing Crystals Philippines | From ₱20",
    description: HOME_DESCRIPTION,
    image: '/assets/display-table.jpg',
    imageAlt: "Bowls of healing crystals with price tags at Cheffy's Crystals Philippines",
    changefreq: 'weekly',
    priority: '1.0',
    jsonLd: graph(
      {
        '@type': 'WebPage',
        '@id': `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: "Cheffy's Crystals — Authentic Healing Crystals Philippines",
        description: HOME_DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
      },
      breadcrumb([{ name: 'Home', url: `${SITE_URL}/` }]),
      productList(),
      voucherOffer(),
    ),
  }),
  makePage({
    path: '/about',
    title: "Our Story — Cheffy's Crystals | Authentic Healing Crystals Philippines Since 2020",
    description: ABOUT_DESCRIPTION,
    image: '/assets/cheffy-booth-neon.jpg',
    imageAlt: "Cheffy at the Cheffy's Crystals booth",
    priority: '0.8',
    jsonLd: graph(
      {
        '@type': 'AboutPage',
        name: "Our Story — Cheffy's Crystals",
        url: `${SITE_URL}/about`,
        description: ABOUT_DESCRIPTION,
        mainEntity: { '@id': `${SITE_URL}/#organization` },
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.q,
          acceptedAnswer: { '@type': 'Answer', text: item.a },
        })),
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Our Story', url: `${SITE_URL}/about` },
      ]),
      voucherOffer(),
    ),
  }),
  makePage({
    path: '/blog',
    title: "Crystal Journal — Cheffy's Crystals | Beginner Guides, Care Tips & More",
    description: BLOG_DESCRIPTION,
    image: '/assets/display-table.jpg',
    changefreq: 'weekly',
    priority: '0.9',
    lastmod: blogs[0]?.isoDate || '2026-12-18',
    jsonLd: graph(
      {
        '@type': 'Blog',
        name: "The Cheffy's Journal",
        description: BLOG_DESCRIPTION,
        url: `${SITE_URL}/blog`,
        publisher: { '@id': `${SITE_URL}/#organization` },
        blogPost: blogs.map((post) => ({
          '@type': 'BlogPosting',
          headline: post.title,
          description: post.excerpt,
          image: absImage(post.img),
          url: `${SITE_URL}/blog/${post.slug}`,
          datePublished: post.isoDate,
          author: { '@type': 'Person', name: 'Cheffy' },
        })),
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
      ]),
    ),
  }),
  makePage({
    path: '/services',
    title: "Services — Cheffy's Crystals | Crystal Consultations, Rune Readings & Corporate Wellness Philippines",
    description: SERVICES_DESCRIPTION,
    image: '/assets/tarot-con-2025.jpg',
    imageAlt: "Cheffy speaking at Tarot Con 2025",
    priority: '0.9',
    jsonLd: graph(
      {
        '@type': 'Service',
        provider: { '@id': `${SITE_URL}/#organization` },
        name: "Crystal Healing & Wellness Services by Cheffy's Crystals",
        description: SERVICES_DESCRIPTION,
        url: `${SITE_URL}/services`,
        areaServed: ['Philippines', 'Metro Manila', 'Cavite'],
        serviceType: [
          'Crystal Consultation',
          'Rune Reading',
          'Oracle Reading',
          'Chakra Healing',
          'Crystal Gridding',
          'Corporate Wellness',
          'Speaking Engagement',
          'Workshop',
        ],
      },
      {
        '@type': 'Person',
        '@id': `${SITE_URL}/#cheffy`,
        name: 'Cheffy',
        jobTitle: 'Crystal Consultant, Speaker & Founder',
        url: `${SITE_URL}/about`,
        worksFor: { '@id': `${SITE_URL}/#organization` },
        sameAs: [
          'https://www.instagram.com/cheffyscrystals/',
          tiktokUrl,
        ],
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Services', url: `${SITE_URL}/services` },
      ]),
    ),
  }),
  makePage({
    path: '/community',
    title: "Community — Cheffy's Crystals | Join the Filipino Crystal Lovers Group",
    description: COMMUNITY_DESCRIPTION,
    image: '/assets/cheffy-booth.jpg',
    priority: '0.6',
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: "Cheffy's Crystals Community",
        description: COMMUNITY_DESCRIPTION,
        url: `${SITE_URL}/community`,
        mainEntity: {
          '@type': 'OnlineBusiness',
          name: "Cheffy's Crystals Community",
          url: 'https://www.facebook.com/groups/681461420992552',
        },
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Community', url: `${SITE_URL}/community` },
      ]),
    ),
  }),
  makePage({
    path: '/legal',
    title: "Legal & BIR Registration — Cheffy's Crystals",
    description: LEGAL_DESCRIPTION,
    image: '/assets/bir-registration-seal.jpg',
    imageAlt: "BIR registration seal for Cheffy's Crystals",
    priority: '0.4',
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: "Legal & BIR Registration — Cheffy's Crystals",
        url: `${SITE_URL}/legal`,
        description: LEGAL_DESCRIPTION,
        about: { '@id': `${SITE_URL}/#organization` },
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Legal', url: `${SITE_URL}/legal` },
      ]),
    ),
  }),
  makePage({
    path: '/quiz',
    title: "Find Your Crystal — Cheffy's Crystals | 1-Minute Crystal Quiz",
    description: QUIZ_DESCRIPTION,
    image: '/assets/display-table.jpg',
    changefreq: 'weekly',
    priority: '0.9',
    jsonLd: graph(
      {
        '@type': 'WebPage',
        name: "Find Your Crystal — Cheffy's Crystals",
        url: `${SITE_URL}/quiz`,
        description: QUIZ_DESCRIPTION,
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': `${SITE_URL}/#organization` },
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Find Your Crystal', url: `${SITE_URL}/quiz` },
      ]),
      productList(),
      voucherOffer(),
    ),
  }),
];

function blogPostPage(post) {
  const path = `/blog/${post.slug}`;
  const url = `${SITE_URL}${path}`;
  const title = `${post.title} — Cheffy's Crystals`;
  const image = absImage(post.img);
  return makePage({
    path,
    title,
    description: post.excerpt,
    image: post.img,
    imageAlt: post.imgAlt || post.title,
    ogType: 'article',
    priority: '0.8',
    lastmod: post.isoDate,
    jsonLd: graph(
      {
        '@type': ['BlogPosting', 'Article'],
        headline: post.title,
        description: post.excerpt,
        articleBody: blogPlain(post),
        image,
        url,
        datePublished: post.isoDate,
        dateModified: post.isoDate,
        articleSection: post.cat,
        timeRequired: post.read,
        inLanguage: 'en-PH',
        author: {
          '@type': 'Person',
          name: 'Cheffy',
          url: `${SITE_URL}/about`,
          jobTitle: 'Founder & Crystal Consultant',
          worksFor: { '@id': `${SITE_URL}/#organization` },
        },
        publisher: { '@id': `${SITE_URL}/#organization` },
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
      },
      breadcrumb([
        { name: 'Home', url: `${SITE_URL}/` },
        { name: 'Blog', url: `${SITE_URL}/blog` },
        { name: post.title, url },
      ]),
    ),
  });
}

const STATIC_BY_PATH = Object.fromEntries(STATIC_PAGES.map((page) => [page.path, page]));

export function getRouteSeo(pathname) {
  const path = normalizePath(pathname);
  if (path.startsWith('/blog/')) {
    const slug = path.slice('/blog/'.length);
    const post = blogs.find((item) => item.slug === slug);
    return post ? blogPostPage(post) : null;
  }
  return STATIC_BY_PATH[path] || null;
}

export const PRERENDER_ROUTES = [
  '/',
  '/about',
  '/services',
  '/quiz',
  '/blog',
  ...blogs.map((post) => `/blog/${post.slug}`),
  '/community',
  '/legal',
];

export function getSitemapEntries() {
  return PRERENDER_ROUTES.map((route) => {
    const seo = getRouteSeo(route);
    return {
      loc: seo.canonical,
      lastmod: seo.lastmod,
      changefreq: seo.changefreq,
      priority: seo.priority,
    };
  });
}

export const OFFICIAL_LINKS = {
  website: SITE_URL,
  shopee: shopeeUrl,
  tiktok: tiktokUrl,
  instagram: 'https://www.instagram.com/cheffyscrystals/',
  facebook: 'https://www.facebook.com/cheffyyyy/',
  facebookGroup: 'https://www.facebook.com/groups/681461420992552',
  whatsapp: 'https://wa.me/639258865615',
  phone: '+639258865615',
  phoneAlt: '+639927859457',
};
