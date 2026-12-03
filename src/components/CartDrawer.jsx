import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { COLORS, SHIPPING_THRESHOLD, formatPrice } from '../data/products'
import { useCart } from '../context/CartContext'
import { productPhotoBase, useExistingPhoto } from '../lib/photos'

function CartThumb({ item }) {
  const photo = useExistingPhoto(productPhotoBase(item.slug, item.color, 0))
  if (photo) {
    return <img className="drawer__chip" src={photo} alt="" />
  }
  return (
    <span
      className="drawer__chip"
      style={{ '--swatch': COLORS[item.color] || '#8FB4C9' }}
      aria-hidden="true"
    />
  )
}

export default function CartDrawer() {
  const {
    items,
    subtotal,
    shipping,
    isOpen,
    closeCart,
    updateQty,
    removeItem,
  } = useCart()
  const closeRef = useRef(null)
  const previouslyFocused = useRef(null)
  const remaining = Math.max(0, SHIPPING_THRESHOLD - subtotal)

  useEffect(() => {
    if (!isOpen) return undefined
    previouslyFocused.current = document.activeElement
    closeRef.current?.focus()
    return () => {
      previouslyFocused.current?.focus?.()
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    function onKey(event) {
      if (event.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, closeCart])

  return (
    <div className={isOpen ? 'drawer is-open' : 'drawer'} hidden={!isOpen}>
      <button type="button" className="drawer__backdrop" aria-label="Close cart" onClick={closeCart} />
      <aside
        className="drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-title"
      >
        <header className="drawer__head">
          <h2 id="cart-title">Cart</h2>
          <button ref={closeRef} type="button" onClick={closeCart}>
            Close
          </button>
        </header>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <p>Your cart is empty.</p>
            <Link to="/shop" className="btn" onClick={closeCart}>
              Shop Open Range
            </Link>
          </div>
        ) : (
          <>
            <ul className="drawer__items">
              {items.map((item) => (
                <li key={item.id}>
                  <CartThumb item={item} />
                  <div>
                    <p className="drawer__name">{item.name}</p>
                    <p className="drawer__meta">
                      {item.color} / {item.size}
                    </p>
                    <div className="qty">
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        onClick={() => updateQty(item.id, item.qty - 1)}
                      >
                        −
                      </button>
                      <span aria-live="polite">{item.qty}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => updateQty(item.id, item.qty + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button type="button" className="text-button" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                  <p className="drawer__price">{formatPrice(item.price * item.qty)}</p>
                </li>
              ))}
            </ul>
            <footer className="drawer__foot">
              {remaining > 0 ? (
                <p className="drawer__ship">Add {formatPrice(remaining)} for free shipping.</p>
              ) : (
                <p className="drawer__ship">Shipping is free on this order.</p>
              )}
              <div className="drawer__sub">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <p className="drawer__note">
                Shipping {shipping === 0 ? 'free' : formatPrice(shipping)} is added at checkout.
              </p>
              <Link to="/checkout" className="btn btn--full" onClick={closeCart}>
                Checkout
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
