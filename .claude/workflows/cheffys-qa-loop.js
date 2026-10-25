export const meta = {
  name: 'cheffys-qa-loop',
  description: "End-to-end QA for Cheffy's Crystals site changes (links, rendering, copy, GEO/SEO, responsiveness), looping fixes with a coder agent until everything scores 10/10",
  phases: [
    { title: 'QA', detail: 'Crawl every route: links, rendering, copy, GEO/SEO, responsiveness' },
    { title: 'Fix', detail: 'Coder agent fixes every reported issue' },
  ],
}

const ROUTES = ['/', '/about', '/services', '/blog', '/community', '/legal']
const MAX_ROUNDS = 5

const QA_SCHEMA = {
  type: 'object',
  properties: {
    dimensions: {
      type: 'object',
      properties: {
        links: { type: 'number' },
        rendering: { type: 'number' },
        copy: { type: 'number' },
        geo: { type: 'number' },
        responsive: { type: 'number' },
      },
      required: ['links', 'rendering', 'copy', 'geo', 'responsive'],
    },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          dimension: { type: 'string', enum: ['links', 'rendering', 'copy', 'geo', 'responsive'] },
          severity: { type: 'string', enum: ['blocker', 'major', 'minor'] },
          page: { type: 'string' },
          description: { type: 'string' },
        },
        required: ['dimension', 'severity', 'page', 'description'],
      },
    },
    summary: { type: 'string' },
  },
  required: ['dimensions', 'issues', 'summary'],
}

function qaPrompt(round) {
  return `You are doing end-to-end QA on the Cheffy's Crystals marketing site (a Vite + React Router SPA) for QA round ${round}.

Setup: start (or reuse) the dev server via preview_start with {"name": "cheffys-crystals"} (config lives in .claude/launch.json, serves on localhost:5173). Confirm it loads without build errors via preview_logs before continuing.

Routes to cover: ${ROUTES.join(', ')} — plus open one real post from /blog (click a blog card to get its real slug; don't guess the URL).

For EACH route, check all five dimensions below. Be thorough and literal-minded — a 10 means you found zero issues after actually checking, not "looks fine at a glance."

1. links — Click every nav link, footer link, in-page #hash anchor, and button/CTA that navigates internally. Confirm each lands on the right page AND the right scroll position (hash links must actually scroll to their target section, not just load the page at the top). Don't actually complete checkout flows on Shopee/TikTok — just confirm those external hrefs are well-formed. Check the browser console for errors after each navigation.
2. rendering — Screenshot each route at desktop width. Look for broken/missing images, overlapping or clipped elements, layout shift, empty sections, or console errors.
3. copy — Read the full visible text of each route (get_page_text). Flag typos, grammar mistakes, placeholder/lorem-ipsum-style text, inconsistent branding/tone, or text that doesn't match what the surrounding UI implies (e.g. a stale price or date).
4. geo — For each route, inspect <title>, meta description, canonical link, Open Graph tags, and any JSON-LD <script type="application/ld+json"> blocks (use javascript_tool to read document.head). Confirm each route has ITS OWN correct title/description (not leftover from another page), that structured data is valid JSON and relevant (Organization/LocalBusiness/Product/FAQPage/AboutPage schema as appropriate), and that Philippines-local signals (geo meta tags, address, areaServed) are present on the homepage.
5. responsive — Use resize_window with preset "mobile" (375x812) then "tablet" (768x1024) on each route, screenshot both, and check for horizontal scroll, overlapping nav/content, unreadable or truncated text, and that the mobile nav menu actually opens and its links work. Reset to preset "desktop" when done.

Score each dimension 1-10 across the WHOLE site (10 = no issues found anywhere for that dimension). List every issue you find, however small, in "issues" with enough detail (dimension, severity, page, description) that a developer can find and reproduce it without re-doing your QA pass. Write a short "summary" sentence of overall site health.`
}

function fixPrompt(issues) {
  return `You are the fixer in a QA → fix loop for the Cheffy's Crystals site (this repo). A QA pass just found the following issues — fix the root cause of each one by editing the actual source files (components are in src/components, pages in src/pages). Don't just patch symptoms, and don't introduce unrelated changes.

Issues to fix:
${JSON.stringify(issues, null, 2)}

When done, briefly list what you changed and why, file by file.`
}

let round = 1
let final = null

while (round <= MAX_ROUNDS) {
  phase('QA')
  log(`QA round ${round}`)
  final = await agent(qaPrompt(round), { phase: 'QA', label: `qa-round-${round}`, schema: QA_SCHEMA })

  if (!final) {
    log(`QA round ${round} failed to return a result — stopping.`)
    break
  }

  const d = final.dimensions
  log(`Round ${round} scores — links:${d.links} rendering:${d.rendering} copy:${d.copy} geo:${d.geo} responsive:${d.responsive} — ${final.issues.length} issue(s)`)

  const allTen = Object.values(d).every((s) => s >= 10)
  if (allTen && final.issues.length === 0) {
    log(`All dimensions scored 10/10 with zero issues after ${round} round(s).`)
    break
  }

  if (round === MAX_ROUNDS) {
    log(`Reached the ${MAX_ROUNDS}-round safety cap without a clean 10/10 pass — stopping and reporting what's left.`)
    break
  }

  phase('Fix')
  await agent(fixPrompt(final.issues), { phase: 'Fix', label: `fix-round-${round}` })
  round++
}

return { rounds: round, final }
