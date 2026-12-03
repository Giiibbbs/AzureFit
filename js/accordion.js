/* ==========================================================================
   AzureFit — js/accordion.js
   FAQ accordion. Each trigger button controls a panel via aria-controls and
   reports its state with aria-expanded. Collapsed panels are `inert` so
   links inside cannot be reached with the keyboard.
   Several items may be open at once.
   ========================================================================== */

export function initAccordions() {
  document.querySelectorAll("[data-accordion]").forEach((accordion) => {
    accordion.querySelectorAll(".accordion__trigger").forEach((trigger) => {
      const panel = document.getElementById(trigger.getAttribute("aria-controls"));
      if (!panel) return;
      panel.inert = true;

      trigger.addEventListener("click", () => {
        const opening = trigger.getAttribute("aria-expanded") !== "true";
        trigger.setAttribute("aria-expanded", String(opening));
        panel.classList.toggle("is-open", opening);
        panel.inert = !opening;
      });
    });
  });

  // Deep link: contact.html#faq-returns opens that question.
  const hash = location.hash.slice(1);
  if (hash) document.querySelector(`.accordion__trigger[data-id="${CSS.escape(hash)}"]`)?.click();
}
