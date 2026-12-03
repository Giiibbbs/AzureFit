import { useState } from 'react'
import { Link } from 'react-router-dom'
import { COLORS, formatPrice, isSoldOut } from '../data/products'
import { useCart } from '../context/CartContext'
import Look from './Look'

export default function ProductCard({ product }) {
  const { addItem } = useCart()
  const [color, setColor] = useState(product.colors[0])
  const [note, setNote] = useState('')
  const href = `/product/${product.slug}?color=${encodeURIComponent(color)}`

  function quickAdd(size) {
    const added = addItem({ slug: product.slug, color, size })
    setNote(added ? `Added ${product.name}, ${color}, ${size}` : 'That size is sold out')
  }

  return (
    <article className="card">
      <Link to={href} className="card__media">
        <Look
          slug={product.slug}
          name={product.name}
          color={color}
          category={product.category}
        />
      </Link>
      <div className="card__quick">
        <div className="swatches" role="group" aria-label={`${product.name} colors`}>
          {product.colors.map((item) => (
            <button
              key={item}
              type="button"
              className="swatch"
              style={{ '--swatch': COLORS[item] }}
              aria-label={item}
              aria-pressed={item === color}
              onClick={() => {
                setColor(item)
                setNote('')
              }}
            />
          ))}
        </div>
        <div className="card__sizes" role="group" aria-label={`Quick add ${product.name}`}>
          {product.sizes.map((size) => {
            const sold = isSoldOut(product, color, size)
            return (
              <button
                key={size}
                type="button"
                disabled={sold}
                aria-label={sold ? `${size}, sold out` : `Add size ${size}`}
                onClick={() => quickAdd(size)}
              >
                {size}
              </button>
            )
          })}
        </div>
        <p className="card__note" role="status">
          {note}
        </p>
      </div>
      <div className="card__meta">
        <h3>
          <Link to={href}>{product.name}</Link>
        </h3>
        <p>{formatPrice(product.price)}</p>
      </div>
    </article>
  )
}
