---
name: a11y-check
description: Audit an AzureFit page for accessibility (WCAG 2.2 AA): semantics, keyboard, focus, contrast, forms, ARIA, motion. Use after building or changing a page, or when asked about accessibility.
---

# Accessibility check

Target: WCAG 2.2 AA.

## Procedure

1. Serve locally and open the page.
2. **Structure:** one `h1`; heading levels do not skip; landmarks present (`header`, `nav`, `main`, `footer`); a "Skip to content" link is the first focusable element; `<html lang="en">`; unique `<title>`.
3. **Keyboard:** Tab through the whole page.
   - Order matches visual order; nothing unreachable; no keyboard traps.
   - `:focus-visible` is clearly visible on every control.
   - Mega-menu: opens with Enter or Space or arrow keys, closes with `Esc`, focus returns to the trigger.
   - Cart drawer: focus moves in on open, is trapped inside, `Esc` closes, focus returns to the cart button; page behind is `inert` or `aria-hidden`.
   - FAQ accordion: buttons with `aria-expanded` and `aria-controls`.
4. **Contrast:** compute ratios for text and UI components (4.5:1 body, 3:1 large text and UI). Check azure on white, azure on sand, white on azure, and placeholder text.
5. **Images and media:** `alt` present and meaningful (or `alt=""` if decorative); no text baked into images.
6. **Forms:** every input has a visible `label`; required fields marked in text; errors in text linked via `aria-describedby`, announced via `aria-live="polite"`; correct `type` and `autocomplete`.
7. **Dynamic UI:** cart count and "added to cart" feedback announced via a live region; size selection uses radio inputs or `aria-pressed`, with a non-color selected indicator.
8. **Motion:** all animation is disabled or reduced under `prefers-reduced-motion: reduce`; no autoplay motion over 5 seconds without a pause control.
9. **Targets and zoom:** 44x44px targets; usable at 200% zoom and 320px width.
10. Where possible, run an automated pass (axe-core via Playwright or Lighthouse) and report results, but do not treat it as sufficient.
11. Report as a table: severity, WCAG criterion, file and selector, fix. Fix, then re-check.
12. Commit fixes in small commits: `Fix <issue> (a11y)`.
