import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { formatPrice } from '../data/products'
import { useCart } from '../context/CartContext'
import { usePageTitle } from '../hooks/usePageTitle'

const FIELDS = [
  { name: 'name', label: 'Full name', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { name: 'city', label: 'City', autoComplete: 'address-level2' },
  { name: 'address', label: 'Address', autoComplete: 'street-address' },
]

export default function Checkout() {
  usePageTitle('Checkout')
  const { items, subtotal, shipping, clearCart } = useCart()
  const navigate = useNavigate()
  const [errors, setErrors] = useState({})
  const [placed, setPlaced] = useState(false)
  const total = subtotal + shipping

  if (items.length === 0 && !placed) {
    return (
      <section className="narrow">
        <h1>Checkout</h1>
        <p>Your cart is empty.</p>
        <Link to="/shop" className="text-link">
          Return to the shop
        </Link>
      </section>
    )
  }

  function onSubmit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    const nextErrors = {}
    for (const field of FIELDS) {
      if (!String(data[field.name] || '').trim()) nextErrors[field.name] = 'This field is required.'
    }
    if (data.email && !String(data.email).includes('@')) {
      nextErrors.email = 'Enter a valid email.'
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const order = {
      id: `AF-${Math.floor(10000 + Math.random() * 90000)}`,
      customer: {
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        city: data.city.trim(),
        address: data.address.trim(),
      },
      items,
      subtotal,
      shipping,
      total,
    }
    sessionStorage.setItem('azurefit-last-order', JSON.stringify(order))
    setPlaced(true)
    clearCart()
    navigate('/checkout/confirmation', { state: order })
  }

  return (
    <section className="checkout">
      <div>
        <p className="eyebrow">Open Range</p>
        <h1>Checkout</h1>
        <form className="form" onSubmit={onSubmit} noValidate>
          {FIELDS.map((field) => (
            <div className="field" key={field.name}>
              <label htmlFor={field.name}>{field.label}</label>
              <input
                id={field.name}
                name={field.name}
                type={field.type || 'text'}
                autoComplete={field.autoComplete}
                aria-invalid={errors[field.name] ? 'true' : 'false'}
                aria-describedby={errors[field.name] ? `${field.name}-error` : undefined}
              />
              {errors[field.name] ? (
                <p id={`${field.name}-error`} className="field__error">
                  {errors[field.name]}
                </p>
              ) : null}
            </div>
          ))}
          <button type="submit" className="btn">
            Place order
          </button>
          <p className="fine">No payment is taken. This confirms the order on this device only.</p>
        </form>
      </div>

      <aside className="summary" aria-label="Order summary">
        <h2>Your order</h2>
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <span>
                {item.name}
                <small>
                  {item.color} / {item.size} × {item.qty}
                </small>
              </span>
              <span>{formatPrice(item.price * item.qty)}</span>
            </li>
          ))}
        </ul>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{shipping === 0 ? 'Free' : formatPrice(shipping)}</dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{formatPrice(total)}</dd>
          </div>
        </dl>
      </aside>
    </section>
  )
}
