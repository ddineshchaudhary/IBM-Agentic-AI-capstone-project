import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

const COVER_COLORS = [
  ['#e74c3c', '#fff'], ['#e67e22', '#fff'], ['#f39c12', '#000'],
  ['#2ecc71', '#fff'], ['#1abc9c', '#fff'], ['#3498db', '#fff'],
  ['#9b59b6', '#fff'], ['#2c3e50', '#fff'], ['#16a085', '#fff'],
  ['#8e44ad', '#fff'], ['#d35400', '#fff'], ['#27ae60', '#fff'],
  ['#2980b9', '#fff'], ['#c0392b', '#fff'], ['#1d3557', '#fff'],
]

export function getCoverColor(bookId) {
  const idx = ((bookId || 1) - 1) % COVER_COLORS.length
  return COVER_COLORS[idx]
}

function formatDelivery() {
  const d = new Date()
  d.setDate(d.getDate() + 4)
  return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
}

export default function BookCard({ book, showActions = true }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const { isInWishlist, toggleWishlist } = useWishlist()
  const [added, setAdded] = useState(false)
  const [error, setError] = useState('')
  const [bg, fg] = getCoverColor(book.id)
  const wishlisted = isInWishlist(book.id)
  const outOfStock = (book.stock ?? 1) <= 0

  const handleAddToCart = async (e) => {
    e.stopPropagation()
    if (!user) { navigate('/login'); return }
    try {
      await addToCart(book.id)
      setError('')
      setAdded(true)
      setTimeout(() => setAdded(false), 1500)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add to cart')
    }
  }

  const handleWishlist = async (e) => {
    e.stopPropagation()
    if (!user) { navigate('/login'); return }
    try {
      await toggleWishlist(book.id)
      setError('')
    } catch {
      setError('Could not update wishlist')
    }
  }

  return (
    <div className="book-card" onClick={() => navigate(`/book/${book.id}`)}>
      <div className="book-cover" style={{ background: bg, color: fg }}>
        {book.coverImage
          ? <img src={book.coverImage} alt={book.title} />
          : <span style={{ padding: '4px', wordBreak: 'break-word', lineHeight: 1.2 }}>{book.title}</span>
        }
      </div>
      <div className="book-info">
        <div className="book-title">{book.title}</div>
        <div className="book-author">by {book.author}</div>
        <div className="book-desc">{book.description}</div>
        <div className="book-format">{book.format}</div>
        <div style={{ fontSize: '0.75rem', marginTop: 2 }}>
          <span className="category-tag">{book.category?.name}</span>
        </div>
        <div className="book-price mt-1">₹{book.price}</div>
        {!outOfStock && book.stock != null && book.stock <= 5 && (
          <div style={{ color: 'var(--accent-gold)', fontSize: '0.75rem' }}>Only {book.stock} left</div>
        )}
        <div className="book-delivery">Delivery by {formatDelivery()}</div>
        {showActions && (
          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
            <button className="btn-primary-custom" style={{ padding: '3px 10px', fontSize: '0.78rem', ...(outOfStock ? { opacity: 0.5, cursor: 'not-allowed' } : {}) }} onClick={handleAddToCart} disabled={outOfStock}>
              <i className="bi bi-cart-plus me-1"></i>{outOfStock ? 'Out of stock' : added ? 'Added!' : 'Add to Cart'}
            </button>
            <button className="btn-secondary-custom" style={{ padding: '3px 10px', fontSize: '0.78rem' }} onClick={handleWishlist}
              title={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}>
              <i className={`bi bi-heart${wishlisted ? '-fill' : ''}`} style={wishlisted ? { color: 'var(--accent-red)' } : {}}></i>
            </button>
          </div>
        )}
        {error && <div style={{ color: 'var(--accent-red)', fontSize: '0.72rem', marginTop: 4 }}>{error}</div>}
      </div>
    </div>
  )
}
