import { useEffect } from 'react';

// Safety net for every .reveal-wrapped section: the CSS hides this content
// (opacity: 0) until JS adds the 'in' class, which is a progressive-enhancement
// risk — if IntersectionObserver is unsupported, JS is slow/blocked, or this
// effect throws, that content would stay invisible indefinitely.
const FALLBACK_REVEAL_MS = 400;

export function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.reveal:not(.in)');

    // No IntersectionObserver support (or a non-browser render): just show
    // everything immediately rather than leaving it permanently hidden.
    if (typeof IntersectionObserver === 'undefined') {
      els.forEach((el) => el.classList.add('in'));
      return;
    }

    // Anything already sitting in (or overlapping) the initial viewport —
    // e.g. the hero/trust bar — is revealed synchronously here instead of
    // waiting on an async IntersectionObserver callback. That async hop is
    // what was delaying the perceived first paint of above-the-fold content
    // and hurting LCP; only content that is actually off-screen needs to
    // wait for the observer (or the fallback timer) to reveal it.
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const toObserve = [];
    els.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom >= 0 && rect.top < vh) {
        el.classList.add('in');
      } else {
        toObserve.push(el);
      }
    });

    if (toObserve.length === 0) return;

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0 });
    toObserve.forEach((el) => io.observe(el));

    // Belt-and-suspenders: if something keeps an element from ever
    // intersecting (observer never fires, layout quirk, etc.), force it
    // visible after a short delay instead of leaving it blank forever.
    const fallback = setTimeout(() => {
      toObserve.forEach((el) => el.classList.add('in'));
    }, FALLBACK_REVEAL_MS);

    return () => { io.disconnect(); clearTimeout(fallback); };
  });
}
