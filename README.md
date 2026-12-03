# AzureFit

Minimal, earthy, editorial athleisure storefront. Plain HTML, CSS and JavaScript (ES modules), no build step.

## Run it

`fetch` and ES modules need http, so serve the folder instead of opening the files directly:

```
npx serve .
# or
python -m http.server 8000
```

## Swap in real photos

Every image is a placeholder until a file exists at its path. Drop a `.jpg` at the path and it appears; no code changes.

- Hero model (optional): a transparent PNG at `assets/images/hero/hero-cutout.png`. It stands in front of the giant wordmark; the hero is fully designed without it.
- Categories: `assets/images/categories/<category>.jpg`
- Looks: `assets/images/looks/<look-id>.jpg`
- Products: `assets/images/products/<product-id>-1.jpg` (path set in `data/products.json`)
- Menu tiles: `assets/images/menu/`, About: `assets/images/about/`

## Catalog

Products, categories and looks live in `data/products.json`. Prices are PHP. See `.claude/skills/add-product`.

## Notes

- Checkout is a demo: it confirms and takes no payment.
- Reviews on the home page, FAQ policies, hours and the `.example` email are placeholder content to replace before launch.
