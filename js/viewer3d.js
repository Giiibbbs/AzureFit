/* ==========================================================================
   AzureFit — js/viewer3d.js
   The 3D studio: a modal that builds a real 3D model of a garment (see
   js/garment3d.js) and lets the visitor orbit, zoom, auto-spin and download
   it as a .glb file. Falls back to a flat, drag-to-tilt photo when WebGL or
   the Three.js CDN is unavailable.
   ========================================================================== */

import { createGarmentStage, supportsWebGL } from "./garment3d.js";
import { formatPHP, trapTab } from "./utils.js";

let modal, dialog, stageEl, titleEl, priceEl, descEl, statusEl, closeBtn, spinBtn, glbBtn;
let stage = null;
let stagePromise = null;
let current = null;
let lastFocus = null;
let fallback = null; // { img, rot } when WebGL is unavailable

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Markup (built once, on first open) ----------------------------------------- */
function ensureModal() {
  if (modal) return;

  modal = document.createElement("div");
  modal.className = "viewer3d-backdrop";
  modal.inert = true;
  modal.innerHTML = `
    <div class="viewer3d-dialog" role="dialog" aria-modal="true" aria-labelledby="viewer3d-title">
      <div class="viewer3d-head">
        <div class="viewer3d-title-wrap">
          <p class="viewer3d-kicker">3D studio</p>
          <h2 class="viewer3d-title" id="viewer3d-title" data-v3d-title></h2>
          <span class="viewer3d-price" data-v3d-price></span>
        </div>
        <button type="button" class="icon-btn" data-v3d-close aria-label="Close 3D studio">
          <svg class="icon" aria-hidden="true"><use href="assets/icons/sprite.svg#close"></use></svg>
        </button>
      </div>
      <div class="viewer3d-stage" data-v3d-stage tabindex="0" role="img" aria-roledescription="3D model">
        <p class="viewer3d-status" data-v3d-status role="status">Building 3D model…</p>
        <p class="viewer3d-hint" aria-hidden="true">Drag to rotate 360° · Scroll to zoom</p>
      </div>
      <div class="viewer3d-foot">
        <p class="viewer3d-desc" data-v3d-desc></p>
        <div class="viewer3d-controls">
          <button type="button" class="viewer3d-ctrl" data-v3d-spin aria-pressed="true">Auto-spin</button>
          <button type="button" class="viewer3d-ctrl" data-v3d-zoom="-0.15" aria-label="Zoom in">+</button>
          <button type="button" class="viewer3d-ctrl" data-v3d-zoom="0.15" aria-label="Zoom out">−</button>
          <button type="button" class="viewer3d-ctrl" data-v3d-reset>Reset</button>
          <button type="button" class="viewer3d-ctrl viewer3d-ctrl--accent" data-v3d-glb disabled>Download .glb</button>
        </div>
      </div>
    </div>`;
  document.body.append(modal);

  dialog = modal.querySelector(".viewer3d-dialog");
  stageEl = modal.querySelector("[data-v3d-stage]");
  titleEl = modal.querySelector("[data-v3d-title]");
  priceEl = modal.querySelector("[data-v3d-price]");
  descEl = modal.querySelector("[data-v3d-desc]");
  statusEl = modal.querySelector("[data-v3d-status]");
  closeBtn = modal.querySelector("[data-v3d-close]");
  spinBtn = modal.querySelector("[data-v3d-spin]");
  glbBtn = modal.querySelector("[data-v3d-glb]");

  closeBtn.addEventListener("click", close3DViewer);
  modal.addEventListener("click", (e) => { if (e.target === modal) close3DViewer(); });

  spinBtn.addEventListener("click", () => {
    const on = spinBtn.getAttribute("aria-pressed") !== "true";
    spinBtn.setAttribute("aria-pressed", String(on));
    stage?.setSpin(on);
  });
  modal.querySelectorAll("[data-v3d-zoom]").forEach((btn) => {
    btn.addEventListener("click", () => stage?.zoomBy(Number(btn.dataset.v3dZoom)));
  });
  modal.querySelector("[data-v3d-reset]").addEventListener("click", () => {
    stage?.reset();
    if (fallback) { fallback.rot = 0; paintFallback(); }
  });
  glbBtn.addEventListener("click", async () => {
    if (!stage || !current) return;
    glbBtn.disabled = true;
    glbBtn.textContent = "Exporting…";
    try {
      await stage.exportGLB(`azurefit-${current.id}`);
    } catch (err) {
      console.error(err);
    }
    glbBtn.textContent = "Download .glb";
    glbBtn.disabled = false;
  });

  // Keyboard: arrows orbit, +/- zoom, Esc closes, Tab stays inside.
  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "Escape") { close3DViewer(); return; }
    if (document.activeElement === stageEl) {
      const moves = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] };
      if (moves[e.key]) {
        e.preventDefault();
        stage?.nudge(...moves[e.key]);
        if (fallback) { fallback.rot += moves[e.key][0] * 40; paintFallback(); }
      }
      if (e.key === "+" || e.key === "=") stage?.zoomBy(-0.15);
      if (e.key === "-") stage?.zoomBy(0.15);
    }
    trapTab(e, dialog);
  });
}

/* ---- Flat fallback ------------------------------------------------------------------ */
function paintFallback() {
  if (fallback) fallback.img.style.transform = `rotateY(${fallback.rot}deg)`;
}

function showFallback(product) {
  stageEl.querySelector(".viewer3d-fallback")?.remove();
  const wrap = document.createElement("div");
  wrap.className = "viewer3d-fallback";
  const img = document.createElement("img");
  img.src = product.cutout || product.image;
  img.alt = "";
  wrap.append(img);
  stageEl.prepend(wrap);
  fallback = { img, rot: 0 };

  let dragging = false, lastX = 0;
  wrap.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    fallback.rot = Math.max(-35, Math.min(35, fallback.rot + (e.clientX - lastX) * 0.4));
    lastX = e.clientX;
    paintFallback();
  });
  wrap.addEventListener("pointerup", () => { dragging = false; });
  statusEl.textContent = "3D needs WebGL and an internet connection. Showing the photo instead.";
}

/* ---- Open / close ------------------------------------------------------------------- */
export async function open3DViewer(product) {
  if (!product) return;
  ensureModal();
  current = product;
  lastFocus = document.activeElement;

  titleEl.textContent = product.name;
  priceEl.textContent = formatPHP(product.price);
  descEl.textContent = product.description || "";
  stageEl.setAttribute("aria-label", `${product.name}, interactive 3D model. Use the arrow keys to rotate.`);
  statusEl.hidden = false;
  statusEl.textContent = "Building 3D model…";
  glbBtn.disabled = true;
  const spinOn = !reducedMotion();
  spinBtn.setAttribute("aria-pressed", String(spinOn));

  modal.inert = false;
  modal.classList.add("is-open");
  document.body.classList.add("is-locked");
  closeBtn.focus({ preventScroll: true });

  try {
    if (!supportsWebGL()) throw new Error("WebGL is not available");
    stagePromise ??= createGarmentStage(stageEl, { autoSpin: spinOn, zoomable: true, fitPadding: 1.1 });
    stage = await stagePromise;
    stage.setActive(true);
    stage.setSpin(spinOn);
    stage.reset();
    const shown = await stage.setGarment(product.cutout || product.image);
    if (!shown || current !== product) return;
    statusEl.hidden = true;
    glbBtn.disabled = false;
  } catch (err) {
    console.warn("3D studio fell back to a photo:", err);
    if (!stage) stagePromise = null; // allow a retry next time
    if (current === product) showFallback(product);
  }
}

export function close3DViewer() {
  if (!modal?.classList.contains("is-open")) return;
  modal.classList.remove("is-open");
  modal.inert = true;
  document.body.classList.remove("is-locked");
  stage?.setActive(false);
  lastFocus?.focus?.({ preventScroll: true });
}
