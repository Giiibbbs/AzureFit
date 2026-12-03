---
name: responsive-check
description: Verify an AzureFit page at every breakpoint for layout, overflow, tap targets, and type scaling. Use after building or changing a page or section, or when asked to check responsiveness or mobile.
---

# Responsive check

## Viewports to test

| Name | Width |
| --- | --- |
| Small phone | 320 |
| Phone | 375 |
| Large phone | 430 |
| Tablet | 768 |
| Laptop | 1024 |
| Desktop | 1280 |
| Wide | 1536 |

## Procedure

1. Serve the site locally (`npx serve .` or `python -m http.server`) since `fetch` needs http, not `file://`.
2. Open the page in a real browser and resize (or use device emulation or a Playwright script) through each width above. Take a screenshot at each when possible.
3. Check at every width:
   - No horizontal scroll (`document.documentElement.scrollWidth <= innerWidth`).
   - Header, announcement bar, and mega-menu work; mobile nav opens, closes, and does not trap scroll.
   - Cart drawer fits the viewport and is usable at 320px.
   - Product grid columns step down cleanly (1 -> 2 -> 3 -> 4), cards do not squash, size selectors wrap.
   - Headings scale fluidly with no awkward wraps or overflow; body text stays 16px or larger on mobile.
   - Tap targets at least 44x44px; adequate spacing between them.
   - Images keep aspect ratio, never stretch, and do not shift layout while loading.
   - Forms are usable with the on-screen keyboard (inputs not hidden, `inputmode` and `autocomplete` set).
4. Also test landscape phone, 200% zoom, and a long product name.
5. Report as a table: width, issue, file and selector, fix. Fix mobile-first, then re-check.
6. Commit fixes in small commits: `Fix <issue> at <width>`.
