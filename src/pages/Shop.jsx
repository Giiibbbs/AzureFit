import { useSearchParams } from 'react-router-dom'
import { CATEGORIES, COLORS, PRODUCTS } from '../data/products'
import { usePageTitle } from '../hooks/usePageTitle'
import ProductCard from '../components/ProductCard'

const COLOR_NAMES = Object.keys(COLORS)

export default function Shop() {
  usePageTitle('Shop')
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || 'All'
  const color = params.get('color') || 'All'
  const sort = params.get('sort') || 'featured'
  const filtered = PRODUCTS.filter((product) => {
    const categoryOk = category === 'All' || product.category === category
    const colorOk = color === 'All' || product.colors.includes(color)
    return categoryOk && colorOk
  }).sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price || a.name.localeCompare(b.name)
    if (sort === 'price-desc') return b.price - a.price || a.name.localeCompare(b.name)
    return PRODUCTS.indexOf(a) - PRODUCTS.indexOf(b)
  })

  function update(next) {
    const merged = {
      category,
      color,
      sort,
      ...next,
    }
    const cleaned = {}
    if (merged.category && merged.category !== 'All') cleaned.category = merged.category
    if (merged.color && merged.color !== 'All') cleaned.color = merged.color
    if (merged.sort && merged.sort !== 'featured') cleaned.sort = merged.sort
    setParams(cleaned)
  }

  const hasFilters = category !== 'All' || color !== 'All' || sort !== 'featured'

  return (
    <section className="band shop">
      <div className="band__head">
        <p className="eyebrow">Open Range</p>
        <h1>Shop</h1>
      </div>

      <div className="toolbar">
        <div className="toolbar__group" role="group" aria-label="Category">
          <button
            type="button"
            aria-pressed={category === 'All'}
            onClick={() => update({ category: 'All' })}
          >
            All
          </button>
          {CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => update({ category: item })}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="toolbar__group toolbar__colors" role="group" aria-label="Color">
          <button
            type="button"
            className="chip"
            aria-pressed={color === 'All'}
            onClick={() => update({ color: 'All' })}
          >
            All colors
          </button>
          {COLOR_NAMES.map((item) => (
            <button
              key={item}
              type="button"
              className="swatch"
              style={{ '--swatch': COLORS[item] }}
              aria-label={item}
              aria-pressed={color === item}
              onClick={() => update({ color: item })}
            />
          ))}
        </div>

        <label className="sort">
          <span>Sort</span>
          <select value={sort} onChange={(event) => update({ sort: event.target.value })}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price low–high</option>
            <option value="price-desc">Price high–low</option>
          </select>
        </label>

        {hasFilters ? (
          <button type="button" className="text-button" onClick={() => setParams({})}>
            Clear
          </button>
        ) : null}
      </div>

      <p className="count">
        {filtered.length} {filtered.length === 1 ? 'piece' : 'pieces'}
      </p>

      {filtered.length === 0 ? (
        <div className="empty">
          <p>Nothing in this combination yet.</p>
          <button type="button" className="btn" onClick={() => setParams({})}>
            Clear
          </button>
        </div>
      ) : (
        <div className="grid grid--3">
          {filtered.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </section>
  )
}
