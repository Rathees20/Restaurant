import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem('restaurant-cart') || '[]')
  } catch (error) {
    console.error('Could not restore the saved cart.', error)
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [note, setNote] = useState('')
  const tableNumber = Number(new URLSearchParams(window.location.search).get('table')) || Number(sessionStorage.getItem('restaurant-table')) || 0

  useEffect(() => {
    localStorage.setItem('restaurant-cart', JSON.stringify(items))
  }, [items])

  const value = useMemo(() => ({
    items,
    note,
    setNote,
    tableNumber,
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    add(item) {
      setItems((current) => {
        const found = current.find((entry) => entry.id === item.id)
        return found
          ? current.map((entry) => entry.id === item.id ? { ...entry, quantity: entry.quantity + 1 } : entry)
          : [...current, { ...item, quantity: 1 }]
      })
    },
    setQuantity(id, quantity) {
      setItems((current) => quantity <= 0
        ? current.filter((entry) => entry.id !== id)
        : current.map((entry) => entry.id === id ? { ...entry, quantity } : entry))
    },
    clear() {
      setItems([])
      setNote('')
    },
  }), [items, note, tableNumber])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
