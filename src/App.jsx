import { useEffect, useRef } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Community from './pages/Community';
import Services from './pages/Services';
import Legal from './pages/Legal';
import Quiz from './pages/Quiz';
import NotFound from './pages/NotFound';
import RouteHead from './components/RouteHead';
import SiteAnalytics from './components/SiteAnalytics';
import { normalizePath } from './seo';

// A plain <a href="/path#id"> (used for cross-page footer/nav links) triggers a
// full browser navigation, not a React Router transition — so on arrival we have
// to scroll to the hash target ourselves, and reset to top when there isn't one.
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (hash) {
      const id = hash.slice(1);
      let cancelled = false;
      let attempts = 0;
      const timers = [];

      // If the visitor scrolls on their own, stop fighting them — only the
      // corrections below should move the page after that.
      const stopCorrecting = () => { cancelled = true; };
      window.addEventListener('wheel', stopCorrecting, { once: true, passive: true });
      window.addEventListener('touchmove', stopCorrecting, { once: true, passive: true });

      // The site sets `html { scroll-behavior: smooth }`, and per spec a
      // scrollIntoView call with behavior: 'auto' defers to that CSS property —
      // it does NOT mean "jump instantly". That matters for the corrective
      // re-aligns below: each one would kick off (and restart) a multi-hundred-
      // ms smooth animation, so a later layout shift could easily outrun them.
      // 'instant' is the explicit opt-out of the CSS behavior for exactly this
      // case; only the very first, user-initiated same-route jump should smooth-scroll.
      const tryScroll = () => {
        if (cancelled) return;
        const el = document.getElementById(id);
        if (el) {
          const behavior = prevPathname.current === pathname ? 'smooth' : 'instant';
          el.scrollIntoView({ behavior, block: 'start' });
          // Content below the fold (the Google Maps iframe, hero/product images,
          // embeds) can still be loading and will shift the whole page's layout
          // after this first scroll lands — e.g. loading an iframe above the
          // target pushes it further down, so the viewport ends up parked on
          // whatever section is now at that old scroll position. Re-align a few
          // more times as that late layout settles instead of trusting a single
          // scrollIntoView call.
          [150, 350, 650, 1100, 1700, 2600, 4000].forEach((delay) => {
            timers.push(setTimeout(() => {
              if (cancelled) return;
              document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
            }, delay));
          });
        } else if (attempts++ < 20) {
          requestAnimationFrame(tryScroll);
        }
      };
      tryScroll();
      prevPathname.current = pathname;
      return () => {
        cancelled = true;
        timers.forEach(clearTimeout);
        window.removeEventListener('wheel', stopCorrecting);
        window.removeEventListener('touchmove', stopCorrecting);
      };
    }
    if (prevPathname.current !== pathname) {
      window.scrollTo(0, 0);
    }
    prevPathname.current = pathname;
  }, [pathname, hash]);

  return null;
}

export default function App() {
  const location = useLocation();
  const path = normalizePath(location.pathname);
  const routed = path + location.search + location.hash;
  return (
    <>
      <RouteHead/>
      <SiteAnalytics/>
      <ScrollManager/>
      <Routes location={routed}>
        <Route path="/"           element={<Home/>}/>
        <Route path="/about"      element={<About/>}/>
        <Route path="/blog"       element={<Blog/>}/>
        <Route path="/blog/:slug" element={<BlogPost/>}/>
        <Route path="/community"  element={<Community/>}/>
        <Route path="/services"   element={<Services/>}/>
        <Route path="/legal"      element={<Legal/>}/>
        <Route path="/quiz"       element={<Quiz/>}/>
        <Route path="*"           element={<NotFound/>}/>
      </Routes>
    </>
  );
}
