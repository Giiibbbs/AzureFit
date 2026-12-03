/* ==========================================================================
   AzureFit — js/utils.js
   Small shared helpers: price formatting, catalog loading, HTML escaping,
   image-frame markup, and the placeholder fallback for missing photos.
   ========================================================================== */

/** Peso formatter, e.g. 1290 -> "₱1,290". */
const pesoFormat = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});
export const formatPHP = (amount) => pesoFormat.format(amount);

/** Escape text before putting it in an HTML string. */
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[ch]);
}

/** Fetch data/products.json once and share the promise between modules. */
let catalogPromise;
export function loadCatalog() {
  catalogPromise ??= fetch("data/products.json").then((res) => {
    if (!res.ok) throw new Error(`Could not load products (${res.status})`);
    return res.json();
  });
  return catalogPromise;
}

/** Markup for a photo frame. The placeholder shows until the image loads. */
export function mediaHTML({ src, alt = "", tone = "sand", ratio = "4x5", lazy = true }) {
  return `<div class="media ratio-${ratio}" data-tone="${esc(tone)}">
    <img src="${esc(src)}" alt="${esc(alt)}" width="800" height="1000"${lazy ? ' loading="lazy"' : ""}>
  </div>`;
}

/** Used by the cart and cards to keep text from jumping. */
export const plural = (n, one, many) => (n === 1 ? one : many);

/**
 * Missing photos: until real images are added, <img> tags 404. Remove them so
 * the sand/azure placeholder shows, and hide the empty frame from screen
 * readers. Error events do not bubble, so listen in the capture phase.
 */
export function initMediaFallback() {
  const drop = (img) => {
    // Optional art (like the hero cutout) simply disappears when it is missing.
    if (img.hasAttribute("data-optional")) {
      img.remove();
      return;
    }
    const frame = img.closest(".media");
    if (!frame) return;
    img.remove();
    frame.setAttribute("aria-hidden", "true");
  };

  document.addEventListener("error", (event) => {
    if (event.target instanceof HTMLImageElement) drop(event.target);
  }, true);

  // Images that already failed before this script ran.
  document.querySelectorAll(".media > img, img[data-optional]").forEach((img) => {
    if (img.complete && img.naturalWidth === 0) drop(img);
  });
}

/** Keep Tab focus inside a container (used by the cart drawer). */
export function trapTab(event, container) {
  if (event.key !== "Tab") return;
  const focusable = [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
  )].filter((el) => el.offsetParent !== null);
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}
