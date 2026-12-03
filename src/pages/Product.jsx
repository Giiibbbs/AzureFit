import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { formatPrice, getProduct, isSoldOut, relatedProducts } from '../data/products'
import { COLORS } from '../data/products'
import { useCart } from '../context/CartContext'
import { usePageTitle } from '../hooks/usePageTitle'
import Look from '../components/Look'
import ProductCard from '../components/ProductCard'

const VIEWS = ['Front', 'Cloth detail', 'Folded']

export default function Product() {
  const { slug } = useParams()
  const product = getProduct(slug)
  usePageTitle(product ? product.name : 'Piece')

  if (!product) {
    return (
      <section className="narrow">
        <h1>This piece is not in the collection.</h1>
        <Link to="/shop" className="text-link">
          Back to the shop
        </Link>
      </section>
    )
  }

  return <ProductDetail key={product.slug} product={product} />
}

function ProductDetail({ product }) {
  const [params] = useSearchParams()
  const requested = params.get('color')
  const startingColor = product.colors.includes(requested) ? requested : product.colors[0]
  const [color, setColor] = useState(startingColor)
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '')
  const [view, setView] = useState(0)
  const [message, setMessage] = useState('')
  const { addItem } = useCart()
  const related = relatedProducts(product)
  const sold = size ? isSoldOut(product, color, size) : false

  useEffect(() => {
    setColor(startingColor)
    setSize(product.sizes.length === 1 ? product.sizes[0] : '')
    setView(0)
    setMessage('')
  }, [product.slug, startingColor])

  function chooseColor(next) {
    setColor(next)
    setView(0)
    setMessage('')
    if (size && isSoldOut(product, next, size)) setSize('')
  }

  function onAdd() {
    if (!size) {
      setMessage('Choose a size.')
      return
    }
    const added = addItem({ slug: product.slug, color, size })
    setMessage(
      added
        ? `Added — ${product.name}, ${color}, ${size}`
        : 'That size is sold out.',
    )
  }

  return (
    <article className="product">
      <div className="gallery">
        <Look
          className="gallery__main"
          slug={product.slug}
          name={product.name}
          color={color}
          category={product.category}
          variant={view}
        />
        <div className="gallery__thumbs" role="group" aria-label="Views">
          {VIEWS.map((label, index) => (
            <button
              key={label}
              type="button"
              aria-pressed={view === index}
              aria-label={`Show ${label.toLowerCase()}`}
              onClick={() => setView(index)}
            >
              <Look
                decorative
                slug={product.slug}
                name={product.name}
                color={color}
                category={product.category}
                variant={index}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="product__info">
        <p className="eyebrow">
          <Link to="/shop">Shop</Link>
          <span aria-hidden="true"> / </span>
          {product.category}
        </p>
        <h1>{product.name}</h1>
        <p className="product__price">{formatPrice(product.price)}</p>
        <p className="lede">{product.description}</p>

        <div className="option">
          <p id="color-label">
            Color <span>{color}</span>
          </p>
          <div className="swatches" role="group" aria-labelledby="color-label">
            {product.colors.map((item) => (
              <button
                key={item}
                type="button"
                className="swatch swatch--lg"
                style={{ '--swatch': COLORS[item] }}
                aria-label={item}
                aria-pressed={color === item}
                onClick={() => chooseColor(item)}
              />
            ))}
          </div>
        </div>

        <div className="option">
          <p id="size-label">Size</p>
          <div className="size-list" role="group" aria-labelledby="size-label">
            {product.sizes.map((item) => {
              const unavailable = isSoldOut(product, color, item)
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={size === item}
                  disabled={unavailable}
                  onClick={() => {
                    setSize(item)
                    setMessage('')
                  }}
                >
                  <span>{item}</span>
                  {unavailable ? <small>Sold out</small> : null}
                </button>
              )
            })}
          </div>
        </div>

        <div className="product__actions">
          <p className="product__status" role="status">
            {message}
          </p>
          <button type="button" className="btn btn--full" disabled={sold} onClick={onAdd}>
            {sold ? 'Sold out' : 'Add to cart'}
          </button>
        </div>

        <div className="accordion">
          <AccordionItem title="Details" defaultOpen>
            <p>{product.details}</p>
            {product.includes ? (
              <ul>
                {product.includes.map((piece) => (
                  <li key={piece}>{piece}</li>
                ))}
              </ul>
            ) : null}
          </AccordionItem>
          <AccordionItem title="Fabric and care">
            <p>{product.fabric}</p>
          </AccordionItem>
          <AccordionItem title="Shipping and returns">
            <p>
              Metro Manila arrives in 3–5 days. Provincial orders arrive in 5–8 days. Shipping is
              free over ₱3,500, and ₱150 below that. Unworn items can be exchanged within 7 days.
            </p>
          </AccordionItem>
        </div>
      </div>

      <section className="related">
        <h2>Goes with</h2>
        <div className="grid grid--3">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>
    </article>
  )
}

function AccordionItem({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="accordion__item">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
        {title}
        <span aria-hidden="true">{open ? '–' : '+'}</span>
      </button>
      {open ? <div className="accordion__panel">{children}</div> : null}
    </div>
  )
}
