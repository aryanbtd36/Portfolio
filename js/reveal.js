/**
 * SCROLL REVEAL CONTROLLER
 * -------------------------------------------------------------------------
 * Adds `.is-revealed` to [data-reveal] elements and to `.timeline-wrap`
 * (which drives the timeline draw) as they scroll into view — once each.
 *
 * Degrades safely:
 *  - prefers-reduced-motion or no IntersectionObserver → reveal immediately.
 *  - a 3s safety net force-reveals anything still hidden so content can
 *    never get stuck invisible.
 *
 * initScrollReveal() is idempotent and is re-run after every route render;
 * already-observed nodes are skipped.
 */
(function () {
  let observer = null;
  const reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const SELECTOR =
    "[data-reveal]:not(.is-revealed):not(.reveal-observed), " +
    ".timeline-wrap:not(.is-revealed):not(.reveal-observed)";

  function reveal(el) {
    el.classList.add("is-revealed");
  }

  function ensureObserver() {
    if (observer) return observer;
    observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            reveal(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { root: null, rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    return observer;
  }

  function scan() {
    const targets = document.querySelectorAll(SELECTOR);
    if (!targets.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(reveal);
      return;
    }

    const obs = ensureObserver();
    targets.forEach((el) => {
      el.classList.add("reveal-observed");
      obs.observe(el);
    });

    // Safety net — never let content stay hidden.
    window.clearTimeout(scan._safety);
    scan._safety = window.setTimeout(() => {
      document
        .querySelectorAll(
          "[data-reveal]:not(.is-revealed), .timeline-wrap:not(.is-revealed)"
        )
        .forEach(reveal);
    }, 3000);
  }

  window.initScrollReveal = scan;
})();
