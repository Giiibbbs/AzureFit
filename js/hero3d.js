/* ==========================================================================
   AzureFit — js/hero3d.js
   Powers the interactive 3D garment turntable in the home hero, with a
   piece switcher and a shortcut to the full 3D Studio modal (.glb export).
   Falls back to the floating cutout photo if WebGL or Three.js fails.
   ========================================================================== */

import { createGarmentStage, supportsWebGL } from "./garment3d.js";
import { loadCatalog } from "./utils.js";
import { open3DViewer } from "./viewer3d.js";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export async function initHero3D() {
  const root = document.querySelector("[data-hero-3d]");
  if (!root) return;

  const stageEl = root.querySelector("[data-hero-stage]");
  const fallbackImg = root.querySelector("[data-hero-fallback]");
  const pieceBtns = [...root.querySelectorAll("[data-hero-piece]")];
  const studioBtn = root.querySelector("[data-hero-open-studio]");
  if (!stageEl || !pieceBtns.length) return;

  let productsById = new Map();
  let activeId = pieceBtns.find((b) => b.getAttribute("aria-pressed") === "true")?.dataset.heroPiece
    || pieceBtns[0].dataset.heroPiece;

  let stage = null;

  const setActivePiece = async (id) => {
    activeId = id;
    const product = productsById.get(id);
    const label = product?.name || id.replace(/-/g, " ");
    const src = product?.cutout || `assets/images/cutouts/${id}.png`;

    pieceBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.heroPiece === id));
    });

    stageEl.setAttribute(
      "aria-label",
      `Interactive 3D garment model: ${label}. Drag horizontally to rotate.`
    );

    if (fallbackImg) {
      fallbackImg.src = src;
      fallbackImg.alt = `${label} floating over an azure studio glow`;
    }

    if (stage) {
      try {
        const shown = await stage.setGarment(src);
        if (shown && fallbackImg) fallbackImg.hidden = true;
      } catch (err) {
        console.warn("Hero 3D switch fell back to cutout image:", err);
        if (fallbackImg) fallbackImg.hidden = false;
      }
    }
  };

  pieceBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.heroPiece;
      if (id && id !== activeId) setActivePiece(id);
    });
  });

  studioBtn?.addEventListener("click", () => {
    const product = productsById.get(activeId) || {
      id: activeId,
      name: pieceBtns.find((b) => b.dataset.heroPiece === activeId)?.textContent.trim() || activeId,
      price: 0,
      image: `assets/images/products/${activeId}-1.png`,
      cutout: `assets/images/cutouts/${activeId}.png`,
    };
    open3DViewer(product);
  });

  try {
    const data = await loadCatalog();
    productsById = new Map(data.products.map((p) => [p.id, p]));
  } catch (err) {
    console.warn("Hero 3D could not load catalog:", err);
  }

  if (!supportsWebGL()) return;

  try {
    stage = await createGarmentStage(stageEl, {
      autoSpin: !reducedMotion(),
      float: true,
      zoomable: false,
      fitPadding: 1.12,
      spinSpeed: 0.36,
    });
    const product = productsById.get(activeId);
    const initialSrc = product?.cutout || `assets/images/cutouts/${activeId}.png`;
    const shown = await stage.setGarment(initialSrc);
    if (shown && fallbackImg) fallbackImg.hidden = true;
  } catch (err) {
    console.warn("Hero 3D stage using cutout fallback:", err);
    if (fallbackImg) fallbackImg.hidden = false;
  }
}
