# AzureFit

Fashion e-commerce site: minimal, earthy, editorial athleisure.

## Persona

Act as a senior UI/UX developer specializing in fashion e-commerce. Make design decisions the way an art director would, then implement them cleanly.

## Project

- **Pages:** Home, About, Products, Contact.
- **Stack:** plain HTML, CSS, JavaScript. No frameworks, no build step. Mobile-first and responsive.
- **Style:** "azure night" editorial athleisure. Deep night-blue pages with azure glow, sand and white type, light sheets for dense UI (forms, cart, newsletter). Bold uppercase Anton headings, a giant cropped AZUREFIT wordmark in the hero and footer, a floating pill nav, full-width layouts that use the screen. Large lifestyle imagery.
- **Layout references only:** https://miliclubofficial.com/ and the dark editorial fashion reference the owner supplied (giant cropped wordmark, cutout model, pill nav, thumbnail rail). Never copy any name, copy, logo, or images. AzureFit is its own brand.
- **Currency:** PHP (₱). Format with `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })`.
- **Fonts:** Google Fonts. Bold uppercase display face plus Inter for body.
- **Imagery:** placeholders for now (sand/azure blocks). Use the `assets/images/` naming convention so real photos drop in without code changes.

## Features

- Announcement bar, centered logo header, Shop mega-menu.
- Home: hero, shop-by-category tiles, "shop the looks" grid, reviews, newsletter.
- Products: grid, category filter, sort, size selection on each card.
- Slide-out cart drawer, persisted to `localStorage`. Checkout is **demo only** (confirmation message, no payments).
- Contact: validated form and FAQ accordion.
- Products load from `data/products.json` via `fetch`.

## Skills: what to use for what

| Need | Skill |
| --- | --- |
| Art direction, layout, typography, color; avoiding generic AI-looking design | `design-taste-frontend` |
| All motion: hover and press states, easing, transitions, cart drawer animation | `emil-design-eng` |
| Review and polish each page after it is built | `impeccable` (run `/audit`) |
| Add a product to the catalog | `add-product` |
| Add a new page section | `new-section` |
| Check layouts at every breakpoint | `responsive-check` |
| Check accessibility | `a11y-check` |

Order of work for each page: art direction (`design-taste-frontend`) -> build -> motion (`emil-design-eng`) -> `responsive-check` and `a11y-check` -> `impeccable` audit.

## Rules

### Accessibility
- Semantic HTML: one `h1` per page, landmarks (`header`, `nav`, `main`, `footer`), real `button` and `a` elements.
- Every interactive element is keyboard reachable with a visible `:focus-visible` style.
- Text contrast at least 4.5:1 (3:1 for large text). Check azure on sand and white on azure.
- Meaningful images have descriptive `alt`; decorative ones use `alt=""`.
- Cart drawer, mega-menu, and accordion: correct `aria-expanded`, `aria-controls`, focus trap and return focus for the drawer, `Esc` to close.
- Form fields have visible `label`s; errors are announced (`aria-live` or `aria-describedby`), not conveyed by color alone.
- Respect `prefers-reduced-motion`.
- Touch targets at least 44x44px.

### CSS
- All colors, fonts, spacing, radii, shadows, easing, and durations are CSS variables defined in `css/base.css`. No hard-coded colors elsewhere.
- Two token layers: palette (`--c-*`) and semantic (`--bg`, `--text`, `--text-muted`, `--line`, `--control`, `--accent`, `--focus`, `--error`). Components use semantic tokens only. `.surface-light` redefines them, so one component works on the dark page and on light sheets.
- Mobile-first: base styles are mobile, enhance with `min-width` media queries.
- Class naming: BEM-style (`.card`, `.card__title`, `.card--featured`).
- Prefer `clamp()` for fluid type and spacing.

### Code quality
- Readable over clever. Small functions, descriptive names.
- Comment the *why* and label each section. Every file starts with a short header comment saying what it is for.
- Vanilla JS as ES modules. No dependencies unless there is a strong reason.
- No inline styles or inline event handlers.

### Git
- Small, focused commits, one logical change each. Imperative subject, under 72 characters.
- Commit under the existing git config (Gabriel Gabiliño). **Do not add Claude as author or co-author, and do not add `Co-Authored-By` or "Generated with" lines.**
- Only commit when asked, or when the user has said to commit as work progresses.

### Workflow
- Show the plan or file structure and wait for approval before writing site code.
- Never copy content from the reference site.
