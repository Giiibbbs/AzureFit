import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { formatPrice } from '../data/products'
import { usePageTitle } from '../hooks/usePageTitle'

function readOrder(state) {
  if (state?.id) return state
  try {
    const saved = sessionStorage.getItem('azurefit-last-order')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

export default function Confirmation() {
  usePageTitle('Order confirmed')
  const location = useLocation()
  const [order, setOrder] = useState(() => readOrder(location.state))

  useEffect(() => {
    if (location.state?.id) {
      sessionStorage.setItem('azurefit-last-order', JSON.stringify(location.state))
      setOrder(location.state)
    }
  }, [location.state])

  if (!order) {
    return (
      <section className="narrow">
        <h1>Order confirmation</h1>
        <p>Place an order from the shop and the confirmation will show here.</p>
        <Link to="/shop" className="text-link">
          Shop Open Range
        </Link>
      </section>
    )
  }

  return (
    <article className="narrow confirm">
      <p className="eyebrow">Open Range</p>
      <h1>Your order is placed.</h1>
      <p className="order-id">Order {order.id}</p>
      <p>
        A note would go to {order.customer.email}. No payment was taken. This confirmation lives
        in this browser only.
      </p>
      <ul className="summary__list">
        {order.items.map((item) => (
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
      <dl className="totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div>
          <dt>Shipping</dt>
          <dd>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>{formatPrice(order.total)}</dd>
        </div>
      </dl>
      <p>
        Deliver to {order.customer.name}, {order.customer.address}, {order.customer.city}. Phone{' '}
        {order.customer.phone}.
      </p>
      <Link to="/shop" className="btn">
        Continue shopping
      </Link>
    </article>
  )
}
