/* ==========================================================================
   AzureFit — js/main.js
   Entry point loaded by every page. Starts the shared features, then the ones
   a page needs (modules detect their own markup and do nothing if it is
   absent).
   ========================================================================== */

import { initMediaFallback } from "./utils.js";
import { initNav } from "./nav.js";
import { initCart } from "./cart.js";
import { initFeatured, initProductsPage } from "./products.js";
import { initAccordions } from "./accordion.js";
import { initForms } from "./form-validation.js";
import { initReveal } from "./reveal.js";
import { initHero3D } from "./hero3d.js";
import { initMarquee } from "./marquee.js";

initMediaFallback();
initNav();
initAccordions();
initForms();
initCart();
initReveal();
initHero3D();
initFeatured();
initProductsPage();
initMarquee();
