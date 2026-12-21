// Static HTML per route, produced with react-dom/server after `vite build`.
//
// The previous prerender launched Puppeteer, caught every error, and exited 0.
// On Render's static build image Chromium is usually missing (or its shared
// libraries are), so the script logged a failure and shipped the empty
// <div id="root"></div> shell for every URL. This script renders the React
// tree in Node instead. If a route comes back empty, or head tags / JSON-LD
// are missing, the build exits 1.
import { readFile, writeFile, mkdir, rm, access } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { getRouteSeo, PRERENDER_ROUTES } from '../src/seo.js';

const ROOT_MARKER = '<div id="root"></div>';
const DIST = 'dist';

function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;');
}

function escapeText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;');
}

function upsertMeta(html, attr, key, content) {
  const tag = `<meta ${attr}="${key}" content="${escapeAttr(content)}"/>`;
  const re = new RegExp(`<meta\\s+${attr}="${key}"\\s+content="[^"]*"\\s*/?>`, 'i');
  if (!re.test(html)) {
    throw new Error(`Template is missing <meta ${attr}="${key}">`);
  }
  return html.replace(re, tag);
}

function applyHead(html, seo) {
  let next = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(seo.title)}</title>`);
  next = upsertMeta(next, 'name', 'description', seo.description);
  next = upsertMeta(next, 'property', 'og:type', seo.ogType);
  next = upsertMeta(next, 'property', 'og:url', seo.canonical);
  next = upsertMeta(next, 'property', 'og:title', seo.ogTitle);
  next = upsertMeta(next, 'property', 'og:description', seo.ogDescription);
  next = upsertMeta(next, 'property', 'og:image', seo.image);
  next = upsertMeta(next, 'property', 'og:image:alt', seo.imageAlt);
  next = upsertMeta(next, 'name', 'twitter:title', seo.ogTitle);
  next = upsertMeta(next, 'name', 'twitter:description', seo.ogDescription);
  next = upsertMeta(next, 'name', 'twitter:image', seo.image);
  const canonical = `<link rel="canonical" href="${escapeAttr(seo.canonical)}"/>`;
  if (!/<link rel="canonical" href="[^"]*"\s*\/?>/.test(next)) {
    throw new Error('Template is missing <link rel="canonical">');
  }
  next = next.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, canonical);
  const json = JSON.stringify(seo.jsonLd).replace(/</g, '\\u003c');
  const script = `<script type="application/ld+json" id="route-jsonld">${json}</script>`;
  if (!next.includes('</head>')) throw new Error('Template is missing </head>');
  next = next.replace('</head>', `    ${script}\n  </head>`);
  return next;
}

// React 19 hoists <link rel="preload"> out of the component tree. renderToString
// still emits them at the start of the string, which would sit inside #root and
// break hydration. Lift them into <head> and keep the root markup aligned with
// what the client renders.
function splitPreloads(appHtml) {
  const preloads = [];
  const body = appHtml.replace(/<link\s+rel="preload"[^>]*\/?>/gi, (tag) => {
    preloads.push(tag);
    return '';
  });
  return { body, preloads };
}

function routeToFile(route) {
  if (route === '/') return path.join(DIST, 'index.html');
  return path.join(DIST, ...route.split('/').filter(Boolean), 'index.html');
}

function assertPage(route, html, seo) {
  if (html.includes(ROOT_MARKER)) {
    throw new Error(`${route} still has an empty <div id="root">`);
  }
  if (!html.includes(`<title>${escapeText(seo.title)}</title>`)) {
    throw new Error(`${route} title was not written`);
  }
  if (!html.includes('rel="canonical"')) throw new Error(`${route} is missing canonical`);
  if (!html.includes('property="og:title"')) throw new Error(`${route} is missing og:title`);
  if (!html.includes('name="twitter:title"')) throw new Error(`${route} is missing twitter:title`);
  if (!html.includes('name="description"')) throw new Error(`${route} is missing description`);
  if (!html.includes('id="route-jsonld"')) throw new Error(`${route} is missing route JSON-LD`);
  if (!html.includes('"@type": "Store"') && !html.includes('"@type":"Store"') && !html.includes('LocalBusiness')) {
    throw new Error(`${route} is missing Organization/Store JSON-LD from the base template`);
  }
  const marker = html.indexOf('id="route-jsonld"');
  const raw = html.slice(marker).match(/id="route-jsonld">([\s\S]*?)<\/script>/);
  if (!raw) throw new Error(`${route} JSON-LD script could not be read back`);
  const data = JSON.parse(raw[1]);
  if (!data['@graph']?.length) throw new Error(`${route} JSON-LD graph is empty`);
  const text = html.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '');
  if (!/<h1[\s>]/.test(text)) throw new Error(`${route} rendered HTML has no <h1>`);
  const root = text.split('id="root"')[1] || '';
  const visible = root.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (visible.length < 80) {
    throw new Error(`${route} root text is too short (${visible.length} chars) — refusing to ship an empty shell`);
  }
  return data;
}

async function loadRenderer() {
  const bundle = path.resolve('.ssr/entry-server.js');
  try {
    await access(bundle);
  } catch {
    throw new Error(`SSR bundle not found at ${bundle}. Run vite build --ssr before prerender.`);
  }
  const mod = await import(pathToFileURL(bundle).href);
  if (typeof mod.render !== 'function') {
    throw new Error('SSR bundle does not export render()');
  }
  return mod.render;
}

async function main() {
  const templatePath = path.join(DIST, 'index.html');
  const template = await readFile(templatePath, 'utf8');
  if (!template.includes(ROOT_MARKER)) {
    throw new Error(`dist/index.html is missing ${ROOT_MARKER}. Refusing to prerender.`);
  }
  const render = await loadRenderer();
  const titles = new Map();

  for (const route of PRERENDER_ROUTES) {
    const seo = getRouteSeo(route);
    if (!seo) throw new Error(`No SEO metadata for ${route}`);
    const { body, preloads } = splitPreloads(render(route));
    let html = template.replace(ROOT_MARKER, `<div id="root">${body}</div>`);
    html = applyHead(html, seo);
    if (preloads.length) {
      html = html.replace('</head>', `    ${preloads.join('\n    ')}\n  </head>`);
    }
    const data = assertPage(route, html, seo);
    if (titles.has(seo.title)) {
      throw new Error(`Duplicate <title> for ${route} and ${titles.get(seo.title)}: ${seo.title}`);
    }
    titles.set(seo.title, route);
    const outPath = routeToFile(route);
    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, html);
    const types = JSON.stringify(data);
    console.log(`✓ ${route} → ${outPath} (${html.length} bytes, json-ld ${types.length} chars)`);
  }

  const home = await readFile(routeToFile('/'), 'utf8');
  const about = await readFile(routeToFile('/about'), 'utf8');
  const quiz = await readFile(routeToFile('/quiz'), 'utf8');
  const post = await readFile(routeToFile('/blog/what-crystal-is-right-for-you'), 'utf8');
  for (const [name, html, needles] of [
    ['home', home, ['priceCurrency', 'PHP', 'CHEFWEB20', 'Offer', 'Find your crystal']],
    ['about', about, ['FAQPage', 'CHEFWEB20']],
    ['quiz', quiz, ['priceCurrency', 'PHP', 'CHEFWEB20', 'Find your crystal']],
    ['blog post', post, ['BlogPosting', 'What Crystal Is Right for You']],
  ]) {
    for (const needle of needles) {
      if (!html.includes(needle)) throw new Error(`${name} HTML is missing ${needle}`);
    }
  }

  for (const file of ['llms.txt', 'llms-full.txt', 'robots.txt', 'sitemap.xml']) {
    const body = await readFile(path.join(DIST, file), 'utf8');
    if (!body.trim()) throw new Error(`dist/${file} is empty`);
    if (file.startsWith('llms') && !body.includes('CHEFWEB20')) {
      throw new Error(`dist/${file} is missing the CHEFWEB20 voucher`);
    }
    if (file === 'robots.txt') {
      for (const bot of ['GPTBot', 'OAI-SearchBot', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended']) {
        if (!body.includes(bot)) throw new Error(`robots.txt is missing ${bot}`);
      }
      if (!body.includes('https://cheffyscrystals.com/sitemap.xml')) {
        throw new Error('robots.txt is missing the sitemap URL');
      }
    }
    if (file === 'sitemap.xml') {
      for (const route of ['/legal', '/quiz', '/blog/what-crystal-is-right-for-you']) {
        if (!body.includes(`https://cheffyscrystals.com${route}`)) {
          throw new Error(`sitemap.xml is missing ${route}`);
        }
      }
    }
  }

  console.log(`\nPrerendered ${PRERENDER_ROUTES.length} routes.`);
}

try {
  await main();
} catch (err) {
  console.error('\nPrerender failed. Refusing to ship empty HTML shells.');
  console.error(err);
  process.exitCode = 1;
} finally {
  await rm(path.resolve('.ssr'), { recursive: true, force: true });
}
