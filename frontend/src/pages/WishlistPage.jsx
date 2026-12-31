import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import BookCard from '../components/BookCard'
import { useWishlist } from '../context/WishlistContext'
import api from '../services/api'

export default function WishlistPage() {
  const { token } = useAuth()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const { removeFromWishlist } = useWishlist()
  const [wishlist, setWishlist] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/wishlist')
      .then(r => setWishlist(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  const handleRemove = async (bookId) => {
    try { await removeFromWishlist(bookId); setWishlist(wishlist.filter(w => w.book.id !== bookId)) }
    catch { setError('Could not remove the book. Please try again.') }
  }

  const handleAddToCart = async (bookId) => {
    try { await addToCart(bookId); navigate('/cart') }
    catch (e) { setError(e.response?.data?.error || 'Could not add to cart') }
  }

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>

  return (
    <div className="page-wrap">
      <div className="breadcrumb-custom"><Link to="/">Home</Link> / My Wishlist</div>
      <div className="page-head">
        <div><h3>My Wishlist</h3><p>{wishlist.length} saved {wishlist.length === 1 ? 'book' : 'books'}</p></div>
      </div>
      {error && <div className="alert-custom mb-3">{error}</div>}

      {wishlist.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <i className="bi bi-heart" style={{ fontSize: '4rem', color: 'var(--text-muted)' }}></i>
          <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>Your wishlist is empty.</p>
          <Link to="/" className="btn-primary-custom" style={{ textDecoration: 'none', display: 'inline-block' }}>Browse Books</Link>
        </div>
      ) : (
        <div className="card-grid">
          {wishlist.map(w => (
            <div key={w.id} className="wish-tile">
              <BookCard book={w.book} showActions={false} />
              <div className="wish-actions">
                <button className="btn-primary-custom" disabled={(w.book.stock ?? 1) <= 0} onClick={() => handleAddToCart(w.book.id)}>
                  <i className="bi bi-cart-plus me-1"></i>{(w.book.stock ?? 1) <= 0 ? 'Out of stock' : 'Add to Cart'}
                </button>
                <button className="remove-btn" onClick={() => handleRemove(w.book.id)}><i className="bi bi-heart-fill me-1"></i>Remove</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
