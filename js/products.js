/* ==========================================================================
   AzureFit — js/products.js
   Loads data/products.json and renders product cards.
   - Products page: category filter, sort, ?look= filter, URL kept in sync.
   - Home page: the "new arrivals" row.
   Each card has a size selector; "Add to cart" requires a size.
   ========================================================================== */

import { addToCart, openCart } from "./cart.js";
import { observeReveals } from "./reveal.js";
import { open3DViewer } from "./viewer3d.js";
import { esc, formatPHP, loadCatalog, mediaHTML, plural } from "./utils.js";

/* ---- Card markup ---------------------------------------------------------------- */
function sizeChips(product) {
  // A single-size item (e.g. a cap) is pre-selected.
  const single = product.sizes.length === 1;
  return product.sizes
    .map((size) => `
      <label class="size">
        <input class="size__input visually-hidden" type="radio" name="size-${esc(product.id)}" value="${esc(size)}"${single ? " checked" : ""}>
        <span class="size__label">${esc(size)}</span>
      </label>`)
    .join("");
}

export function cardHTML(product) {
  return `
    <li>
      <article class="product-card" data-id="${esc(product.id)}">
        <div class="product-card__media">
          ${mediaHTML({ src: product.image, alt: product.imageAlt, tone: product.tone })}
          <button type="button" class="product-card__3d" data-view-3d aria-label="View ${esc(product.name)} in 3D">
            <svg class="icon product-card__3d-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Zm0 0v9m0 9v-9m0 0 8-4.5M12 12 4 7.5"/></svg>
            <span>3D</span>
          </button>
        </div>
        <div class="product-card__body">
          <div class="product-card__top">
            <h3 class="product-card__name">${esc(product.name)}</h3>
            <p class="product-card__price">${formatPHP(product.price)}</p>
          </div>
          <fieldset class="sizes">
            <legend class="sizes__legend">Size<span class="visually-hidden"> for ${esc(product.name)}</span></legend>
            <div class="sizes__row">${sizeChips(product)}</div>
          </fieldset>
          <p class="product-card__error" role="alert"></p>
          <button type="button" class="btn btn--outline btn--block" data-add>Add to cart</button>
        </div>
      </article>
    </li>`;
}

/** Clicking "Add to cart" or "3D" inside any grid. */
function bindAddToCart(grid, productsById) {
  grid.addEventListener("click", (e) => {
    const viewBtn = e.target.closest("[data-view-3d]");
    if (viewBtn) {
      const card = viewBtn.closest(".product-card");
      const product = productsById.get(card.dataset.id);
      if (product) open3DViewer(product);
      return;
    }

    const btn = e.target.closest("[data-add]");
    if (!btn) return;

    const card = btn.closest(".product-card");
    const error = card.querySelector(".product-card__error");
    const chosen = card.querySelector(".size__input:checked");

    if (!chosen) {
      error.textContent = "Please select a size.";
      card.querySelector(".size__input")?.focus();
      return;
    }

    error.textContent = "";
    addToCart(card.dataset.id, chosen.value);
    openCart();
  });

  // Choosing a size clears the error.
  grid.addEventListener("change", (e) => {
    if (e.target.matches(".size__input")) {
      e.target.closest(".product-card").querySelector(".product-card__error").textContent = "";
    }
  });
}

/* ---- Home: new arrivals ----------------------------------------------------------- */
export async function initFeatured() {
  const grid = document.querySelector("[data-featured]");
  if (!grid) return;

  try {
    const { products } = await loadCatalog();
    const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
    const byId = new Map(products.map((p) => [p.id, p]));
    grid.innerHTML = newest.map(cardHTML).join("");
    observeReveals(grid, "li");
    bindAddToCart(grid, byId);
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<li>We could not load products right now. Please refresh the page.</li>`;
  }
}

/* ---- Products page ------------------------------------------------------------------ */
const SORTS = {
  featured: null, // keep the order from the JSON file
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

export async function initProductsPage() {
  const grid = document.querySelector("[data-product-grid]");
  if (!grid) return;

  const filtersEl = document.querySelector("[data-filters]");
  const sortEl = document.querySelector("[data-sort]");
  const countEl = document.querySelector("[data-result-count]");
  const titleEl = document.querySelector("[data-page-title]");
  const noteEl = document.querySelector("[data-look-note]");
  const emptyEl = document.querySelector("[data-empty]");

  let data;
  try {
    data = await loadCatalog();
  } catch (err) {
    console.error(err);
    grid.innerHTML = `<li>We could not load products right now. Please refresh the page.</li>`;
    return;
  }

  // Start from the URL: ?category=tops&sort=newest&look=coastal-run
  const params = new URLSearchParams(location.search);
  const state = {
    category: data.categories.some((c) => c.id === params.get("category")) ? params.get("category") : "all",
    sort: params.get("sort") in SORTS ? params.get("sort") : "featured",
    look: data.looks.find((l) => l.id === params.get("look")) ?? null,
  };

  // Filter pills: "All" plus one per category.
  filtersEl.innerHTML = [{ id: "all", name: "All" }, ...data.categories]
    .map((c) => `<button type="button" class="filter" data-category="${esc(c.id)}" aria-pressed="false">${esc(c.name)}</button>`)
    .join("");
  sortEl.value = state.sort;

  function update() {
    let list = data.products.filter((p) => state.category === "all" || p.category === state.category);
    if (state.look) list = list.filter((p) => state.look.productIds.includes(p.id));
    if (SORTS[state.sort]) list = [...list].sort(SORTS[state.sort]);

    grid.innerHTML = list.map(cardHTML).join("");
    observeReveals(grid, "li");
    emptyEl.hidden = list.length > 0;

    filtersEl.querySelectorAll(".filter").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.category === state.category));
    });

    // Heading and page title follow the current view.
    const category = data.categories.find((c) => c.id === state.category);
    const heading = state.look ? state.look.name : category ? category.name : "Shop all";
    titleEl.textContent = heading;
    document.title = `${heading} | AzureFit`;

    // "Showing the look" note with a way back.
    noteEl.hidden = !state.look;
    if (state.look) noteEl.querySelector("[data-look-name]").textContent = state.look.name;

    // Result count is a polite live region.
    const text = `${list.length} ${plural(list.length, "piece", "pieces")}`;
    countEl.textContent = text;

    // Keep the URL shareable without adding history entries.
    const next = new URLSearchParams();
    if (state.category !== "all") next.set("category", state.category);
    if (state.sort !== "featured") next.set("sort", state.sort);
    if (state.look) next.set("look", state.look.id);
    const query = next.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  }

  filtersEl.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    state.category = btn.dataset.category;
    update();
  });

  sortEl.addEventListener("change", () => {
    state.sort = sortEl.value;
    update();
  });

  noteEl.querySelector("[data-clear-look]").addEventListener("click", () => {
    state.look = null;
    update();
  });

  const byId = new Map(data.products.map((p) => [p.id, p]));
  bindAddToCart(grid, byId);
  update();
}
