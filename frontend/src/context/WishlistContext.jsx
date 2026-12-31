import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import api from '../services/api'

const WishlistContext = createContext(null)

export function WishlistProvider({ children }) {
  const { token } = useAuth()
  const [wishlistIds, setWishlistIds] = useState(new Set())

  const fetchWishlist = useCallback(async () => {
    if (!token) { setWishlistIds(new Set()); return }
    try {
      const res = await api.get('/wishlist')
      setWishlistIds(new Set(res.data.map(w => w.book.id)))
    } catch {
      setWishlistIds(new Set())
    }
  }, [token])

  useEffect(() => { fetchWishlist() }, [fetchWishlist])

  const isInWishlist = (bookId) => wishlistIds.has(bookId)

  const addToWishlist = async (bookId) => {
    await api.post(`/wishlist/add/${bookId}`, {})
    setWishlistIds(prev => new Set(prev).add(bookId))
  }

  const removeFromWishlist = async (bookId) => {
    await api.delete(`/wishlist/remove/${bookId}`)
    setWishlistIds(prev => { const s = new Set(prev); s.delete(bookId); return s })
  }

  const toggleWishlist = (bookId) =>
    isInWishlist(bookId) ? removeFromWishlist(bookId) : addToWishlist(bookId)

  return (
    <WishlistContext.Provider value={{ wishlistIds, isInWishlist, addToWishlist, removeFromWishlist, toggleWishlist, fetchWishlist }}>
      {children}
    </WishlistContext.Provider>
  )
}

export function useWishlist() {
  return useContext(WishlistContext)
}
