import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import api from '../services/api'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { token } = useAuth()
  const [cartItems, setCartItems] = useState([])
  const [cartCount, setCartCount] = useState(0)

  const fetchCart = useCallback(async () => {
    if (!token) { setCartItems([]); setCartCount(0); return }
    try {
      const res = await api.get('/cart', { headers: { Authorization: `Bearer ${token}` } })
      setCartItems(res.data)
      setCartCount(res.data.reduce((sum, i) => sum + i.quantity, 0))
    } catch {
      setCartItems([])
      setCartCount(0)
    }
  }, [token])

  useEffect(() => { fetchCart() }, [fetchCart])

  const addToCart = async (bookId, quantity = 1) => {
    await api.post('/cart/add', { bookId, quantity }, { headers: { Authorization: `Bearer ${token}` } })
    await fetchCart()
  }

  const updateQuantity = async (itemId, quantity) => {
    await api.put(`/cart/update/${itemId}`, { quantity }, { headers: { Authorization: `Bearer ${token}` } })
    await fetchCart()
  }

  const removeItem = async (itemId) => {
    await api.delete(`/cart/remove/${itemId}`, { headers: { Authorization: `Bearer ${token}` } })
    await fetchCart()
  }

  const clearCart = () => {
    setCartItems([])
    setCartCount(0)
    if (token) {
      api.delete('/cart/clear', { headers: { Authorization: `Bearer ${token}` } }).catch(() => {})
    }
  }

  return (
    <CartContext.Provider value={{ cartItems, cartCount, fetchCart, addToCart, updateQuantity, removeItem, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  return useContext(CartContext)
}
