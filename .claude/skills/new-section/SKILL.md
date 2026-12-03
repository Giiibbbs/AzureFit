---
name: new-section
description: Add a new page section (hero, tiles, grid, reviews, banner, etc.) to an AzureFit page following the project's conventions. Use when building or adding a section to any page.
---

# Add a new section

## Steps

1. Read `CLAUDE.md` and the target page to match structure and tone.
2. Art direction first: apply `design-taste-frontend` for layout, type, and color. One idea per section, generous whitespace, no generic card-soup.
3. Markup:
   - Wrap in `<section class="section section--<name>" aria-labelledby="<name>-title">`.
   - A heading with matching `id` (`h2` unless it is the page's single `h1`).
   - Images: `loading="lazy"` (not for the hero), explicit `width` and `height` to avoid layout shift, meaningful `alt`.
4. Styles:
   - Add its rules to the page's stylesheet in `css/pages/`, or create `css/sections/<name>.css` and add a `<link rel="stylesheet">` for it in the page `<head>` (there is no `@import` chain; every stylesheet is its own link).
   - Mobile-first, BEM classes, CSS variables only (no raw hex, no magic numbers when a spacing token exists).
5. Behavior (only if needed): a small ES module in `js/`, with a header comment, initialized from the page's entry script. No inline handlers.
6. Motion: apply `emil-design-eng` for hover, press, and reveal. Honor `prefers-reduced-motion`.
7. Verify with `responsive-check` and `a11y-check`.
8. Commit as one small commit: `Add <name> section to <page>`.

## Section header comment template

```html
<!-- ============================================
     SECTION: <Name>
     Purpose: <one line>
     ============================================ -->
```
