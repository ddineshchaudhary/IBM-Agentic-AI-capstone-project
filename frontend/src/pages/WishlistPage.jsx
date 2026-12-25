import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import BookCard from '../components/BookCard'
import api from '../services/api'

export default function WishlistPage() {
  const { token } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/wishlist', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setWishlist(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  const handleRemove = async (bookId) => {
    await api.delete(`/wishlist/remove/${bookId}`, { headers: { Authorization: `Bearer ${token}` } })
    setWishlist(wishlist.filter(w => w.book.id !== bookId))
  }

  const handleAddToCart = async (bookId) => {
    await addToCart(bookId)
    navigate('/cart')
  }

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <div className="breadcrumb-custom"><Link to="/">Home</Link> / My Wishlist</div>
      <h4 style={{ color: 'var(--text-primary)', marginBottom: 20 }}>My Wishlist ({wishlist.length})</h4>

      {wishlist.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <i className="bi bi-heart" style={{ fontSize: '4rem', color: 'var(--text-muted)' }}></i>
          <p style={{ color: 'var(--text-secondary)', marginTop: 16 }}>Your wishlist is empty.</p>
          <Link to="/" className="btn-primary-custom">Browse Books</Link>
        </div>
      ) : (
        <div>
          {wishlist.map(w => (
            <div key={w.id} style={{ position: 'relative', marginBottom: 12 }}>
              <BookCard book={w.book} />
              <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 6 }}>
                <button className="btn-primary-custom" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => handleAddToCart(w.book.id)}>
                  <i className="bi bi-cart-plus me-1"></i>Add to Cart
                </button>
                <button style={{ background: 'none', border: '1px solid var(--accent-red)', color: 'var(--accent-red)', borderRadius: 4, padding: '4px 8px', cursor: 'pointer', fontSize: '0.8rem' }} onClick={() => handleRemove(w.book.id)}>
                  <i className="bi bi-heart-fill me-1"></i>Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
