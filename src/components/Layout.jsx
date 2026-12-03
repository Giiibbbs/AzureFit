import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'

export default function Layout() {
  const { isOpen } = useCart()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    document.body.style.overflow = isOpen || menuOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen, menuOpen])

  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="topbar">
        <p className="announce">Open Range is here. Free shipping over ₱3,500.</p>
        <Header menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
      </div>
      <main id="main" className="page" key={location.pathname}>
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
