---
name: add-product
description: Add a new product to AzureFit's catalog in data/products.json. Use when the user wants to add, create, or import a product or collection item.
---

# Add a product

Products live in `data/products.json`. Never hard-code products in HTML.

## Steps

1. Read `data/products.json` and match the existing shape exactly.
2. Collect from the user (ask only for what is missing): name, category, price in PHP, colors, sizes, short description.
3. Build the entry:
   ```json
   {
     "id": "kebab-case-unique-id",
     "name": "Product Name",
     "category": "tops | bottoms | outerwear | sets | accessories",
     "price": 1890,
     "currency": "PHP",
     "sizes": ["XS", "S", "M", "L", "XL"],
     "colors": ["azure", "sand"],
     "image": "assets/images/products/<id>-1.jpg",
     "imageAlt": "Describe the product and how it is styled",
     "description": "One or two plain sentences.",
     "featured": false,
     "createdAt": "YYYY-MM-DD"
   }
   ```
4. Rules:
   - `id` is unique and stable (the cart stores it in localStorage).
   - `price` is a number in whole PHP, no symbol.
   - `category` must match an existing filter value; if it is new, also update the filter list and the category tiles.
   - `imageAlt` is required and descriptive.
   - Until real photos exist, point `image` at the placeholder naming convention.
5. Validate the JSON parses (`node -e "JSON.parse(require('fs').readFileSync('data/products.json','utf8'))"`).
6. Commit as its own small commit: `Add <product name> to catalog`.
