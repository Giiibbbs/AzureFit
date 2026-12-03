import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getProduct, isSoldOut, shippingFor } from '../data/products'

const STORAGE_KEY = 'azurefit-cart'
const CartContext = createContext(null)

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addItem = useCallback(({ slug, color, size }) => {
    const product = getProduct(slug)
    if (!product || isSoldOut(product, color, size)) return false
    if (!product.colors.includes(color) || !product.sizes.includes(size)) return false

    setItems((current) => {
      const id = `${slug}__${color}__${size}`
      const existing = current.find((item) => item.id === id)
      if (existing) {
        return current.map((item) =>
          item.id === id ? { ...item, qty: item.qty + 1 } : item,
        )
      }
      return [
        ...current,
        {
          id,
          slug,
          name: product.name,
          color,
          size,
          price: product.price,
          qty: 1,
        },
      ]
    })
    return true
  }, [])

  const updateQty = useCallback((id, qty) => {
    setItems((current) =>
      current
        .map((item) => (item.id === id ? { ...item, qty } : item))
        .filter((item) => item.qty > 0),
    )
  }, [])

  const removeItem = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])
  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.qty, 0)
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    return {
      items,
      count,
      subtotal,
      shipping: shippingFor(subtotal),
      addItem,
      updateQty,
      removeItem,
      clearCart,
      isOpen,
      openCart,
      closeCart,
    }
  }, [items, isOpen, addItem, updateQty, removeItem, clearCart, openCart, closeCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error('useCart must be used within CartProvider')
  return value
}
