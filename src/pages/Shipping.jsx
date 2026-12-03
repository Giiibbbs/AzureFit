import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle'

export default function Shipping() {
  usePageTitle('Shipping')

  return (
    <article className="prose">
      <p className="eyebrow">Orders</p>
      <h1>Shipping and exchanges</h1>
      <ul className="plain-list">
        <li>Metro Manila: 3–5 days.</li>
        <li>Provincial: 5–8 days.</li>
        <li>Free shipping on orders over ₱3,500.</li>
        <li>A flat ₱150 shipping fee on orders below ₱3,500.</li>
        <li>7-day exchange on unworn items, with tags attached.</li>
      </ul>
      <p>
        Exchanges are for a new size or color of the same piece, when it is in stock. Checkout on
        this site does not take payment. <Link to="/size-guide">Read the size guide</Link>
      </p>
    </article>
  )
}
