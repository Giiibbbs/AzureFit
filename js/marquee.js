/* ==========================================================================
   AzureFit — js/marquee.js
   Turns the review rows into a looping sideways marquee. Each row's group of
   cards is cloned once (the clone is hidden from assistive tech) so the loop
   has no gap. A Pause/Play button stops the motion, and visitors who prefer
   reduced motion keep the plain swipeable rows.
   ========================================================================== */

export function initMarquee() {
  const marquee = document.querySelector("[data-marquee]");
  if (!marquee) return;

  const toggle = document.querySelector("[data-marquee-toggle]");
  const rows = [...marquee.querySelectorAll("[data-marquee-row]")];
  const motionOk = window.matchMedia("(prefers-reduced-motion: no-preference)");

  /* Clone each group once, hidden from screen readers and from Tab. */
  const addClones = () => {
    rows.forEach((row) => {
      const group = row.querySelector("[data-marquee-group]");
      const clone = group.cloneNode(true);
      clone.removeAttribute("data-marquee-group");
      clone.setAttribute("data-marquee-clone", "");
      clone.setAttribute("aria-hidden", "true");
      clone.inert = true;
      group.after(clone);
      row.removeAttribute("tabindex"); // nothing to scroll by keyboard while it drifts
      row.removeAttribute("role");
      row.removeAttribute("aria-label");
    });
  };

  const removeClones = () => {
    rows.forEach((row) => {
      row.querySelector("[data-marquee-clone]")?.remove();
      row.setAttribute("tabindex", "0");
      row.setAttribute("role", "region");
      row.setAttribute("aria-label", `Customer reviews, row ${rows.indexOf(row) + 1}`);
    });
  };

  const setPaused = (paused) => {
    marquee.classList.toggle("is-paused", paused);
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.textContent = paused ? "Play" : "Pause";
    }
  };

  const start = () => {
    if (marquee.classList.contains("is-live")) return;
    addClones();
    marquee.classList.add("is-live");
    setPaused(false);
    if (toggle) toggle.hidden = false;
  };

  const stop = () => {
    if (!marquee.classList.contains("is-live")) return;
    marquee.classList.remove("is-live", "is-paused");
    removeClones();
    if (toggle) toggle.hidden = true;
  };

  toggle?.addEventListener("click", () => {
    setPaused(!marquee.classList.contains("is-paused"));
  });

  const sync = () => (motionOk.matches ? start() : stop());
  motionOk.addEventListener("change", sync);
  sync();
}
