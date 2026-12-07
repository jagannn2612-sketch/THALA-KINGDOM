import { createContext, useContext, useEffect, useState } from 'react'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('tk_cart')
    return saved ? JSON.parse(saved) : []
  })

  useEffect(() => {
    localStorage.setItem('tk_cart', JSON.stringify(items))
  }, [items])

  const addToCart = (product, quantity = 1, size = '') => {
    const chosenSize = size || (product.sizes && product.sizes[0]) || 'Standard'
    setItems((prev) => {
      const existing = prev.find((i) => i.product.id === product.id && i.size === chosenSize)
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.size === chosenSize
            ? { ...i, quantity: Math.min(i.quantity + quantity, product.stock) }
            : i
        )
      }
      return [...prev, { product, quantity, size: chosenSize }]
    })
  }

  const updateQuantity = (productId, size, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, size)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId && i.size === size ? { ...i, quantity } : i))
    )
  }

  const removeFromCart = (productId, size) => {
    setItems((prev) => prev.filter((i) => !(i.product.id === productId && i.size === size)))
  }

  const clearCart = () => setItems([])

  const subtotal = items.reduce(
    (sum, i) => sum + Number(i.product.effective_price_inr || i.product.price_inr) * i.quantity,
    0
  )
  const count = items.reduce((sum, i) => sum + i.quantity, 0)

  return (
    <CartContext.Provider
      value={{ items, addToCart, updateQuantity, removeFromCart, clearCart, subtotal, count }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
