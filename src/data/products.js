export const COLORS = {
  Sky: '#8FB4C9',
  Ink: '#1E2A32',
  Cloud: '#F3F1EC',
  Tide: '#6E8B84',
  Mist: '#D5D8D2',
  Sand: '#CDB9A2',
  Slate: '#5C6670',
}

export const CATEGORIES = ['Tops', 'Bottoms', 'Sets', 'Layers', 'Accessories']

export const SHIPPING_THRESHOLD = 3500
export const SHIPPING_FLAT = 150

const XSXL = ['XS', 'S', 'M', 'L', 'XL']
const XSL = ['XS', 'S', 'M', 'L']
const SL = ['S', 'M', 'L']
const SXL = ['S', 'M', 'L', 'XL']
const ONE = ['One size']

export const PRODUCTS = [
  {
    slug: 'clearline-tank',
    name: 'Clearline Tank',
    category: 'Tops',
    price: 1890,
    colors: ['Sky', 'Ink'],
    sizes: XSXL,
    soldOut: [{ color: 'Ink', size: 'M' }],
    featured: true,
    description:
      'Narrow straps and a clean neckline, cut close through the body with a hem that sits a little long. The cloth is a matte stretch jersey that stays in place when you lift your arms. Wear it on warm sessions, or under the Open Air Jacket when the day keeps going.',
    details:
      'Fitted through the torso with a straight hem. Binding at the neck and armholes is kept thin so it does not show under a layer. Part of Open Range, the first AzureFit collection.',
    fabric:
      'Stretch jersey, 79% nylon and 21% elastane. Machine wash cold with like colors. Hang dry. Do not bleach or tumble dry.',
    goesWith: ['drift-short', 'open-air-jacket', 'shore-set'],
  },
  {
    slug: 'halden-tee',
    name: 'Halden Tee',
    category: 'Tops',
    price: 1690,
    colors: ['Cloud', 'Tide'],
    sizes: XSXL,
    soldOut: [],
    description:
      'A relaxed crew with a slightly dropped shoulder and a hem that lands at the hip. Midweight cotton, washed soft, with a collar that keeps its shape. It works over the Stillwater Bra, on the walk in, and for the slow hour after.',
    details:
      'Boxy without being oversized. The sleeve ends above the elbow. Side seams are straight so it layers cleanly over a bra or tank. Part of Open Range.',
    fabric:
      'Cotton jersey, 100% cotton. Machine wash cold with like colors. Tumble on low or hang dry. Warm iron if needed.',
    goesWith: ['stillwater-bra', 'rest-day-hoodie', 'range-set'],
  },
  {
    slug: 'stillwater-bra',
    name: 'Stillwater Bra',
    category: 'Tops',
    price: 2290,
    colors: ['Sand', 'Ink'],
    sizes: XSL,
    soldOut: [],
    description:
      'A scooped neck and a wide underband, supportive enough for low-impact work without feeling rigid. The knit is smooth and compressive, and it lies flat under a tee. Made for studio hours, long walks, and days that start slow.',
    details:
      'Pullover style with a double-layer front and a bonded underband. Removable pads sit in a pocket. Offered from XS to L. Part of Open Range.',
    fabric:
      'Compressive knit, 75% nylon and 25% elastane. Machine wash cold. Hang dry. Remove pads before washing.',
    goesWith: ['longline-legging', 'halden-tee', 'range-set'],
  },
  {
    slug: 'drift-short',
    name: 'Drift Short',
    category: 'Bottoms',
    price: 2490,
    colors: ['Mist', 'Tide'],
    sizes: XSXL,
    soldOut: [],
    description:
      'A mid-rise short with a relaxed leg and a clean hem just above the knee. Light woven stretch, with an inner drawcord so the waist sits where you want it. From an easy session to the rest of the afternoon.',
    details:
      'Elastic waist, side pockets deep enough for a phone, and a hem that does not flare. The rise covers the waistband of a tank. Part of Open Range.',
    fabric:
      'Lightweight woven stretch, 92% polyester and 8% elastane. Machine wash cold. Hang dry. Warm iron on the reverse.',
    goesWith: ['clearline-tank', 'shore-set', 'field-tote'],
  },
  {
    slug: 'arc-wide-pant',
    name: 'Arc Wide Pant',
    category: 'Bottoms',
    price: 3790,
    colors: ['Sand', 'Slate'],
    sizes: SL,
    soldOut: [{ color: 'Slate', size: 'L' }],
    featured: true,
    description:
      'A high rise and a wide, straight leg, with enough room to move and enough shape to look considered. The cloth is a lightweight weave with an elastic waist and a hidden drawcord. Tailored enough for the day, easy enough to train in.',
    details:
      'Full length with a clean front and angled side pockets. The leg falls straight from the hip. Offered in S, M, and L. If you are between sizes, take the larger one. Part of Open Range.',
    fabric:
      'Lightweight woven stretch, 92% polyester and 8% elastane. Machine wash cold. Hang dry. Warm iron on the reverse.',
    goesWith: ['open-air-jacket', 'halden-tee', 'field-tote'],
  },
  {
    slug: 'longline-legging',
    name: 'Longline Legging',
    category: 'Bottoms',
    price: 3290,
    colors: ['Ink', 'Sky'],
    sizes: XSXL,
    soldOut: [],
    description:
      'High rise, full length, with a smooth front and a waistband that holds without pinching. The knit is sculpting and opaque, with a soft face. For longer sessions and the commute home.',
    details:
      'Wide waistband, gusseted, with flatlock seams. The ankle is finished clean, with no cuff. Part of Open Range.',
    fabric:
      'Sculpting knit, 75% nylon and 25% elastane. Machine wash cold. Hang dry. Do not use fabric softener.',
    goesWith: ['stillwater-bra', 'open-air-jacket', 'range-set'],
  },
  {
    slug: 'shore-set',
    name: 'Shore Set',
    category: 'Sets',
    price: 4090,
    colors: ['Sky', 'Sand'],
    sizes: XSXL,
    soldOut: [],
    featured: true,
    includes: ['Clearline Tank', 'Drift Short'],
    description:
      'The Clearline Tank and the Drift Short, cut to be worn as one and sold in a shared size. Sky or Sand, with the same calm hand-feel through both pieces. The set is ₱290 less than buying the two pieces apart, and it carries you from a morning session into an ordinary afternoon.',
    details:
      'Includes the Clearline Tank and the Drift Short in the size and color you choose. The set colors are dyed together and differ from some of the single-piece colorways. Part of Open Range.',
    fabric:
      'Tank: stretch jersey, 79% nylon and 21% elastane. Short: lightweight woven stretch, 92% polyester and 8% elastane. Machine wash cold. Hang dry.',
    goesWith: ['open-air-jacket', 'daybreak-crew-socks', 'field-tote'],
  },
  {
    slug: 'range-set',
    name: 'Range Set',
    category: 'Sets',
    price: 6790,
    colors: ['Ink', 'Slate'],
    sizes: XSL,
    soldOut: [],
    includes: ['Longline Legging', 'Stillwater Bra', 'Halden Tee'],
    description:
      'The Longline Legging, Stillwater Bra, and Halden Tee, offered together in one size. Ink or Slate, dyed as a group so the three pieces read as one. A quiet uniform for a session and whatever follows it, priced below the three pieces bought separately.',
    details:
      'Includes the Longline Legging, Stillwater Bra, and Halden Tee. Offered from XS to L. Set colors are Ink and Slate, separate from the single-piece dyes. Part of Open Range.',
    fabric:
      'Legging and bra: compressive knit, 75% nylon and 25% elastane. Tee: 100% cotton jersey. Machine wash cold. Hang dry the knit pieces.',
    goesWith: ['open-air-jacket', 'drift-short', 'daybreak-crew-socks'],
  },
  {
    slug: 'open-air-jacket',
    name: 'Open Air Jacket',
    category: 'Layers',
    price: 4890,
    colors: ['Cloud', 'Slate'],
    sizes: SXL,
    soldOut: [{ color: 'Cloud', size: 'S' }],
    featured: true,
    description:
      'Relaxed through the shoulder, cropped at the hip, with a clean zip and two quiet pockets. The cloth has a light structure and folds small in a bag. Throw it on before a session, or when the air cools on the way home.',
    details:
      'Stand collar, two-way zip, and side pockets set low. The body is cropped to sit with a high-rise pant. Offered from S to XL. Part of Open Range.',
    fabric:
      'Light structured weave, 88% polyester and 12% elastane. Machine wash cold. Reshape and hang dry. Do not iron the zipper.',
    goesWith: ['arc-wide-pant', 'clearline-tank', 'field-tote'],
  },
  {
    slug: 'rest-day-hoodie',
    name: 'Rest Day Hoodie',
    category: 'Layers',
    price: 3590,
    colors: ['Mist', 'Ink'],
    sizes: XSXL,
    soldOut: [],
    description:
      'An oversized hood and a brushed interior, with dropped shoulders and ribbed cuffs. The hem is long enough to tuck or leave. For the walk home and the hours you are not training.',
    details:
      'Kangaroo pocket, tonal drawcord, and a hood that stays back when you want it off your face. The fit is roomy. Size down if you want it closer. Part of Open Range.',
    fabric:
      'Brushed cotton blend, 80% cotton and 20% polyester. Machine wash cold with like colors. Tumble low. Do not iron the print area — there is no print.',
    goesWith: ['drift-short', 'halden-tee', 'daybreak-crew-socks'],
  },
  {
    slug: 'daybreak-crew-socks',
    name: 'Daybreak Crew Socks',
    category: 'Accessories',
    price: 490,
    colors: ['Cloud', 'Sky'],
    sizes: ONE,
    soldOut: [],
    description:
      'A mid-calf crew in a fine rib, sold as two pairs. Cushion sits at the heel and toe, and the arch is light so the sock stays up without squeezing. Cloud or Sky, for sessions and the shoes you wear after.',
    details:
      'Two pairs per pack. One size, intended for shoe sizes 5–10. Ribbed cuff sits mid-calf. Part of Open Range.',
    fabric:
      'Fine rib, 78% cotton, 20% polyester, 2% elastane. Machine wash cold. Tumble low.',
    goesWith: ['clearline-tank', 'drift-short', 'field-tote'],
  },
  {
    slug: 'field-tote',
    name: 'Field Tote',
    category: 'Accessories',
    price: 2190,
    colors: ['Sand'],
    sizes: ONE,
    soldOut: [],
    description:
      'A structured open tote in Sand, with a flat base and short handles that sit on the shoulder. There is room for a change of clothes, a bottle, and the jacket you just took off. Canvas, unlined, with a pocket on the inside wall.',
    details:
      'One size. Handles drop about 22 cm. The base is firm enough that the bag stands when you set it down. An interior pocket fits a phone and keys. Part of Open Range.',
    fabric:
      'Heavy cotton canvas in Sand. Spot clean with a damp cloth. Air dry. Do not machine wash.',
    goesWith: ['open-air-jacket', 'shore-set', 'rest-day-hoodie'],
  },
]

export function formatPrice(amount) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    minimumFractionDigits: 2,
  }).format(amount)
}

export function getProduct(slug) {
  return PRODUCTS.find((product) => product.slug === slug)
}

export function isSoldOut(product, color, size) {
  return product.soldOut.some((item) => item.color === color && item.size === size)
}

export function shippingFor(subtotal) {
  if (subtotal <= 0 || subtotal >= SHIPPING_THRESHOLD) return 0
  return SHIPPING_FLAT
}

export function relatedProducts(product) {
  return product.goesWith.map((slug) => getProduct(slug)).filter(Boolean)
}
