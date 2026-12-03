import { useState } from 'react'
import { Link } from 'react-router-dom'

export default function Footer() {
  const [done, setDone] = useState(false)

  function onSubmit(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') || '').trim()
    if (!email.includes('@')) return
    setDone(true)
  }

  return (
    <footer className="footer">
      <div className="footer__grid">
        <div>
          <p className="footer__mark">AzureFit</p>
          <p className="footer__line">Move in clear air.</p>
          {done ? (
            <p className="footer__thanks" role="status">
              Thank you. You are on the list.
            </p>
          ) : (
            <form className="newsletter" onSubmit={onSubmit}>
              <label htmlFor="newsletter-email">Notes on new pieces</label>
              <div className="newsletter__row">
                <input
                  id="newsletter-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Email address"
                />
                <button type="submit" className="btn">
                  Join
                </button>
              </div>
            </form>
          )}
        </div>
        <nav aria-label="Footer">
          <Link to="/shop">Shop</Link>
          <Link to="/about">About</Link>
          <Link to="/circle">The Circle</Link>
          <Link to="/size-guide">Size guide</Link>
          <Link to="/shipping">Shipping</Link>
        </nav>
      </div>
      <p className="footer__copy">© 2026 AzureFit. All rights reserved.</p>
    </footer>
  )
}
