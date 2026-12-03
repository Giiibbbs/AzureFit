import { useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'

const LINKS = [
  { to: '/shop', label: 'Shop' },
  { to: '/about', label: 'About' },
  { to: '/circle', label: 'The Circle' },
]

export default function Header({ menuOpen, setMenuOpen }) {
  const { count, openCart } = useCart()
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, setMenuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    function onKey(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen, setMenuOpen])

  return (
    <header className="header">
      <Link to="/" className="wordmark">
        AzureFit
      </Link>
      <button
        type="button"
        className="nav-toggle"
        aria-expanded={menuOpen}
        aria-controls="site-menu"
        onClick={() => setMenuOpen((open) => !open)}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>
      <nav id="site-menu" className={menuOpen ? 'nav is-open' : 'nav'} aria-label="Primary">
        {LINKS.map((link) => (
          <NavLink key={link.to} to={link.to}>
            {link.label}
          </NavLink>
        ))}
      </nav>
      <button type="button" className="cart-button" onClick={openCart}>
        Cart{count > 0 ? ` (${count})` : ''}
        <span className="visually-hidden">
          {count === 1 ? ', 1 item' : `, ${count} items`}
        </span>
      </button>
    </header>
  )
}
