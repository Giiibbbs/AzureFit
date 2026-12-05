/* ==========================================================================
   AzureFit — js/reveal.js
   Lightweight scroll-triggered reveal using IntersectionObserver.
   Adds .reveal-ready to <html> so content stays visible if JS is unavailable.
   Dynamic grids (like products) call observeReveals(container) after render.
   ========================================================================== */

const REVEAL_SELECTORS = [
  ".statement",
  ".section__head",
  ".rail > li",
  ".looks > li",
  ".reviews > li",
  ".newsletter",
  ".story__text",
  ".story__media",
  ".values > li",
  ".cta-panel",
  ".contact-info",
  ".contact-layout > .sheet",
  ".accordion__item",
  ".site-footer__grid > *",
];

const STAGGER_GROUPS = ".rail, .looks, .reviews, .values, .product-grid, .site-footer__grid, .accordion";

let observer;

function getObserver() {
  if (observer) return observer;

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
  );

  return observer;
}

/**
 * Mark and observe elements inside `root` for scroll reveal.
 * If `markSelector` is passed (e.g. "li" for dynamically rendered product grids),
 * matching children are tagged with [data-reveal] and staggered.
 */
export function observeReveals(root = document, markSelector = null) {
  if (!("IntersectionObserver" in window)) return;

  document.documentElement.classList.add("reveal-ready");

  const targets = new Set();

  if (markSelector) {
    root.querySelectorAll(markSelector).forEach((el) => {
      el.setAttribute("data-reveal", "");
      targets.add(el);
    });
  } else {
    for (const sel of REVEAL_SELECTORS) {
      root.querySelectorAll(sel).forEach((el) => {
        el.setAttribute("data-reveal", "");
        targets.add(el);
      });
    }
    root.querySelectorAll("[data-reveal]").forEach((el) => targets.add(el));
  }

  // Assign a stagger index to siblings inside list/grid groups.
  root.querySelectorAll(STAGGER_GROUPS).forEach((group) => {
    let i = 0;
    for (const child of group.children) {
      if (child.hasAttribute("data-reveal")) {
        child.style.setProperty("--reveal-i", String(Math.min(i, 6)));
        i += 1;
      }
    }
  });

  const io = getObserver();
  for (const el of targets) {
    if (!el.classList.contains("is-revealed")) {
      io.observe(el);
    }
  }
}

export function initReveal() {
  observeReveals(document);
}
