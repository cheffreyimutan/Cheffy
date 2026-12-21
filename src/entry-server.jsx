import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App.jsx';

// Build-time render used by scripts/prerender.mjs. No browser, no Puppeteer.
export function render(url) {
  const html = renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );
  if (!html || !html.includes('<')) {
    throw new Error(`SSR produced empty markup for ${url}`);
  }
  return html;
}
