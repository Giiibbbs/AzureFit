/* ==========================================================================
   AzureFit — js/nav.js
   Shop mega-menu (desktop) and full-screen menu (mobile).
   Both follow the disclosure pattern: a button with aria-expanded controls
   a panel. Panels are `inert` while closed so they cannot take focus.
   ========================================================================== */

export function initNav() {
  initMegaMenu();
  initMobileNav();
  initPillNav();
}

/* ---- Floating pill nav -------------------------------------------------------
   Hidden at the top of the page (the header is already there). After the
   visitor scrolls a little it rises into view as a quick shop and cart bar.
   While hidden it is `inert`, so it cannot take keyboard focus. */
function initPillNav() {
  const pill = document.querySelector("[data-pill]");
  if (!pill) return;

  const SHOW_AFTER = 320; // px scrolled
  let visible = false;
  let queued = false;

  pill.inert = true;

  const update = () => {
    queued = false;
    const shouldShow = window.scrollY > SHOW_AFTER;
    if (shouldShow === visible) return;
    visible = shouldShow;
    pill.classList.toggle("is-visible", visible);
    pill.inert = !visible;
  };

  // One check per frame, however fast the page scrolls.
  window.addEventListener("scroll", () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  update();
}

/* ---- Mega-menu --------------------------------------------------------------- */
function initMegaMenu() {
  const trigger = document.querySelector("[data-mega-trigger]");
  const panel = document.getElementById("mega-shop");
  if (!trigger || !panel) return;

  const item = trigger.closest("li");
  let closeTimer;

  const open = () => {
    clearTimeout(closeTimer);
    panel.inert = false;
    panel.classList.add("is-open");
    trigger.setAttribute("aria-expanded", "true");
  };

  const close = () => {
    clearTimeout(closeTimer);
    panel.classList.remove("is-open");
    panel.inert = true;
    trigger.setAttribute("aria-expanded", "false");
  };

  // Click / Enter / Space (works for touch and keyboard).
  trigger.addEventListener("click", () => {
    trigger.getAttribute("aria-expanded") === "true" ? close() : open();
  });

  // Mouse hover with a short grace period so the pointer can travel
  // from the button to the panel without it closing.
  item.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") open(); });
  item.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") closeTimer = setTimeout(close, 160);
  });

  // Esc closes and returns focus to the trigger.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      const hadFocus = panel.contains(document.activeElement);
      close();
      if (hadFocus) trigger.focus();
    }
  });

  // Close when focus leaves the menu or the page is clicked elsewhere.
  item.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !item.contains(e.relatedTarget)) close();
  });
  document.addEventListener("click", (e) => {
    if (!item.contains(e.target)) close();
  });

  // Links inside the panel close it (page is navigating).
  panel.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
}

/* ---- Mobile menu --------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.querySelector("[data-nav-toggle]");
  const panel = document.getElementById("mobile-nav");
  if (!toggle || !panel) return;

  const iconUse = toggle.querySelector("use");
  const setIcon = (name) => iconUse?.setAttribute("href", `assets/icons/sprite.svg#${name}`);

  const open = () => {
    panel.inert = false;
    panel.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    setIcon("close");
    document.body.classList.add("is-locked");
  };

  const close = () => {
    panel.classList.remove("is-open");
    panel.inert = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    setIcon("menu");
    document.body.classList.remove("is-locked");
  };

  toggle.addEventListener("click", () => {
    toggle.getAttribute("aria-expanded") === "true" ? close() : open();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel.classList.contains("is-open")) {
      close();
      toggle.focus();
    }
  });

  panel.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });

  // Leaving the mobile layout closes the menu.
  window.matchMedia("(min-width: 64rem)").addEventListener("change", (e) => { if (e.matches) close(); });
}
