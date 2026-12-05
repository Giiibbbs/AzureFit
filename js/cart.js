/* ==========================================================================
   AzureFit — js/cart.js
   Cart state (saved to localStorage) and the slide-out drawer UI.
   Items are stored as { id, size, qty }; names and prices are always read
   from data/products.json so they cannot go stale.
   Checkout is a demo: it shows a confirmation and takes no payment.
   ========================================================================== */

import { esc, formatPHP, loadCatalog, mediaHTML, plural, trapTab } from "./utils.js";

const STORAGE_KEY = "azurefit-cart-v1";
const FREE_SHIPPING_AT = 2500; // PHP

let items = readStorage();
let catalog = new Map(); // product id -> product
let view = "cart"; // "cart" or "demo" (post-checkout message)
let lastFocus = null; // element to return focus to when the drawer closes

// Drawer elements (created in initCart).
let drawer, overlay, body, foot, live, titleCount, closeBtn;

/* ---- Storage ----------------------------------------------------------------- */
function readStorage() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(raw)) return [];
    return raw.filter((i) => i && typeof i.id === "string" && typeof i.size === "string" && i.qty > 0);
  } catch {
    return []; // private mode or corrupt data: start empty
  }
}

function writeStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* storage unavailable: the cart still works for this visit */
  }
}

/* ---- State changes ------------------------------------------------------------- */
const keyOf = (item) => `${item.id}|${item.size}`;
const totalCount = () => items.reduce((n, i) => n + i.qty, 0);

function commit() {
  writeStorage();
  render();
}

export function addToCart(id, size) {
  const existing = items.find((i) => i.id === id && i.size === size);
  if (existing) existing.qty += 1;
  else items.push({ id, size, qty: 1 });
  view = "cart";
  commit();
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.classList.remove("is-pop");
    void el.offsetWidth; // restart pop animation on repeated adds
    el.classList.add("is-pop");
  });
  const product = catalog.get(id);
  if (product) announce(`${product.name}, size ${size}, added to your cart.`);
}

function changeQty(key, delta) {
  const item = items.find((i) => keyOf(i) === key);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) items = items.filter((i) => i !== item);
  commit();
}

function removeItem(key) {
  items = items.filter((i) => keyOf(i) !== key);
  commit();
}

/* ---- Drawer open / close ---------------------------------------------------------- */
// Everything outside the drawer becomes inert while it is open.
const pageRegions = () =>
  [...document.body.children].filter((el) => el !== drawer && el !== overlay && el.tagName !== "SCRIPT");

export function openCart() {
  lastFocus = document.activeElement;
  drawer.classList.add("is-open");
  overlay.classList.add("is-open");
  drawer.inert = false;
  pageRegions().forEach((el) => (el.inert = true));
  document.body.classList.add("is-locked");
  closeBtn.focus({ preventScroll: true }); // a visible, named control; the dialog title is announced
}

export function closeCart() {
  drawer.classList.remove("is-open");
  overlay.classList.remove("is-open");
  drawer.inert = true;
  pageRegions().forEach((el) => (el.inert = false));
  document.body.classList.remove("is-locked");
  if (view === "demo") view = "cart"; // leaving the demo message resets the view
  render();
  lastFocus?.focus?.({ preventScroll: true });
}

/* ---- Rendering ---------------------------------------------------------------------- */
function render() {
  const count = totalCount();

  // Header badge and accessible name.
  document.querySelectorAll("[data-cart-count]").forEach((el) => {
    el.textContent = count;
    el.hidden = count === 0;
  });
  document.querySelectorAll("[data-cart-open]").forEach((btn) => {
    btn.setAttribute("aria-label", `Open cart, ${count} ${plural(count, "item", "items")}`);
  });
  if (titleCount) titleCount.textContent = count ? `(${count})` : "";

  if (!drawer) return;
  if (view === "demo") return renderDemo();

  const lines = items
    .map((item) => ({ item, product: catalog.get(item.id) }))
    .filter((line) => line.product);

  if (!lines.length) {
    body.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty.</p>
        <a class="btn btn--primary" href="products.html">Shop all products</a>
      </div>`;
    foot.hidden = true;
    return;
  }

  const subtotal = lines.reduce((sum, { item, product }) => sum + product.price * item.qty, 0);
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const progress = Math.min(1, subtotal / FREE_SHIPPING_AT);

  body.innerHTML = `
    <div class="cart-ship">
      <p>${remaining
        ? `You are <strong>${formatPHP(remaining)}</strong> away from free shipping.`
        : "<strong>You have free shipping.</strong>"}</p>
      <div class="cart-ship__bar" aria-hidden="true"><div class="cart-ship__fill"></div></div>
    </div>
    <ul class="cart-items">${lines.map(lineHTML).join("")}</ul>`;

  body.querySelector(".cart-ship__fill").style.setProperty("--progress", progress);
  foot.hidden = false;
  foot.querySelector("[data-cart-subtotal]").textContent = formatPHP(subtotal);
}

function lineHTML({ item, product }) {
  const key = esc(keyOf(item));
  return `
    <li class="cart-item">
      ${mediaHTML({ src: product.image, alt: product.imageAlt, tone: product.tone, ratio: "3x4" })}
      <div>
        <p class="cart-item__name">${esc(product.name)}</p>
        <p class="cart-item__meta">Size ${esc(item.size)}</p>
        <div class="cart-item__row">
          <div class="qty" role="group" aria-label="Quantity for ${esc(product.name)}, size ${esc(item.size)}">
            <button type="button" data-action="dec" data-key="${key}" aria-label="Decrease quantity"><svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#minus"></use></svg></button>
            <span class="qty__value" aria-live="polite">${item.qty}</span>
            <button type="button" data-action="inc" data-key="${key}" aria-label="Increase quantity"><svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#plus"></use></svg></button>
          </div>
          <span class="cart-item__price">${formatPHP(product.price * item.qty)}</span>
        </div>
        <button type="button" class="cart-item__remove" data-action="remove" data-key="${key}" aria-label="Remove ${esc(product.name)}, size ${esc(item.size)}">Remove</button>
      </div>
    </li>`;
}

function renderDemo() {
  body.innerHTML = `
    <div class="cart-demo">
      <p class="cart-demo__title">Demo checkout</p>
      <p>This is a demo store, so no payment was taken and no order was placed. Your cart has been kept so you can keep exploring.</p>
      <button type="button" class="btn btn--primary" data-action="back">Back to cart</button>
      <button type="button" class="btn btn--outline" data-action="clear">Clear cart</button>
    </div>`;
  foot.hidden = true;
}

/** Polite screen-reader message (e.g. "added to your cart"). */
function announce(message) {
  live.textContent = "";
  // A tick later so repeated identical messages are still announced.
  setTimeout(() => (live.textContent = message), 50);
}

/* ---- Setup ------------------------------------------------------------------------------ */
export async function initCart() {
  buildDrawer();

  // Header buttons open the drawer.
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-cart-open]")) openCart();
  });

  // Esc closes; Tab stays inside while open.
  document.addEventListener("keydown", (e) => {
    if (!drawer.classList.contains("is-open")) return;
    if (e.key === "Escape") closeCart();
    else trapTab(e, drawer);
  });

  // Keep several tabs in sync.
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY) {
      items = readStorage();
      render();
    }
  });

  render(); // badge count right away, before the catalog arrives

  try {
    const data = await loadCatalog();
    catalog = new Map(data.products.map((p) => [p.id, p]));
    // Drop items whose product no longer exists.
    items = items.filter((i) => catalog.has(i.id));
    writeStorage();
  } catch (err) {
    console.error(err);
    body.innerHTML = `<div class="cart-empty"><p>We could not load your cart. Please refresh the page.</p></div>`;
    return;
  }
  render();
}

function buildDrawer() {
  overlay = document.createElement("div");
  overlay.className = "cart-overlay";
  overlay.addEventListener("click", closeCart);

  drawer = document.createElement("aside");
  drawer.className = "cart-drawer surface-light"; // light sheet over the dark page
  drawer.id = "cart-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-modal", "true");
  drawer.setAttribute("aria-labelledby", "cart-title");
  drawer.inert = true;
  drawer.innerHTML = `
    <div class="cart-drawer__head">
      <h2 class="cart-drawer__title" id="cart-title">Your cart <span data-title-count></span></h2>
      <button type="button" class="icon-btn" data-cart-close aria-label="Close cart"><svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#close"></use></svg></button>
    </div>
    <div class="cart-drawer__body" data-cart-body tabindex="-1"></div>
    <div class="cart-drawer__foot" data-cart-foot hidden>
      <p class="cart-subtotal"><span>Subtotal</span><span data-cart-subtotal></span></p>
      <p class="cart-note">Taxes and shipping are calculated at checkout.</p>
      <button type="button" class="btn btn--primary btn--block" data-action="checkout">Checkout (demo)</button>
    </div>
    <p class="visually-hidden" role="status" aria-live="polite" data-cart-live></p>`;

  document.body.append(overlay, drawer);

  body = drawer.querySelector("[data-cart-body]");
  foot = drawer.querySelector("[data-cart-foot]");
  live = drawer.querySelector("[data-cart-live]");
  titleCount = drawer.querySelector("[data-title-count]");

  closeBtn = drawer.querySelector("[data-cart-close]");
  closeBtn.addEventListener("click", closeCart);

  // One delegated listener handles every button inside the drawer.
  drawer.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { action, key } = btn.dataset;

    if (action === "inc") changeQty(key, 1);
    if (action === "dec") changeQty(key, -1);
    if (action === "remove") removeItem(key);
    if (action === "checkout") { view = "demo"; render(); body.focus(); }
    if (action === "back") { view = "cart"; render(); body.focus(); }
    if (action === "clear") { items = []; view = "cart"; commit(); body.focus(); }

    // Put focus back on the same control after the list re-renders.
    if (key && (action === "inc" || action === "dec")) {
      drawer.querySelector(`[data-action="${action}"][data-key="${CSS.escape(key)}"]`)?.focus();
    } else if (action === "remove") {
      (drawer.querySelector('[data-action="remove"]') ?? body).focus();
    }
  });
}
