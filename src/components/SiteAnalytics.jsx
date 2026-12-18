import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { platformFromUrl, placementFromLink, track, trackAiReferral } from '../analytics';

const SCROLL_MARKS = [25, 50, 75, 90];

function absoluteUrl(href) {
  try {
    return new URL(href, window.location.origin).toString();
  } catch {
    return href;
  }
}

export default function SiteAnalytics() {
  const { pathname } = useLocation();

  useEffect(() => {
    track('page_view', { page_path: pathname });
  }, [pathname]);

  useEffect(() => {
    trackAiReferral();
  }, []);

  useEffect(() => {
    const fired = new Set();
    const measure = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const pct = scrollable <= 0 ? 100 : (window.scrollY / scrollable) * 100;
      for (const mark of SCROLL_MARKS) {
        if (pct + 0.5 >= mark && !fired.has(mark)) {
          fired.add(mark);
          track('scroll_depth', { percent: mark, page_path: pathname });
        }
      }
    };
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        measure();
      });
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    const onClick = (event) => {
      const el = event.target.closest?.('a[href], [data-platform]');
      if (!el) return;
      const rawHref = el.href || el.getAttribute('href') || '';
      if (!rawHref) return;
      const destination_url = absoluteUrl(rawHref);
      const platform = el.dataset.platform || platformFromUrl(destination_url);
      if (!platform) return;
      const card = el.closest('[data-product-name]');
      const product_name = el.dataset.productName || card?.dataset.productName || '';
      const rawPrice = el.dataset.pricePhp || card?.dataset.pricePhp || '';
      const price = Number(rawPrice);
      track('cta_click', {
        platform,
        product_name,
        price_php: Number.isFinite(price) && price > 0 ? price : undefined,
        placement: placementFromLink(el, destination_url),
        destination_url,
      });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return null;
}
