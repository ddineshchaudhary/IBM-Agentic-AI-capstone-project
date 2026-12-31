import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'
import { getCoverColor } from '../components/BookCard'
import { StarDisplay, StarInput } from '../components/StarRating'

export default function BookDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, token } = useAuth()
  const { addToCart } = useCart()
  const { isInWishlist, toggleWishlist } = useWishlist()
  const [actionError, setActionError] = useState('')

  const [book, setBook] = useState(null)
  const [related, setRelated] = useState([])
  const [reviews, setReviews] = useState([])
  const [review, setReview] = useState({ rating: 0, comment: '' })
  const inWishlist = isInWishlist(Number(id))
  const [addedToCart, setAddedToCart] = useState(false)
  const [loading, setLoading] = useState(true)
  const [reviewError, setReviewError] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/books/${id}`),
      api.get(`/books/related/${id}`),
      api.get(`/reviews/book/${id}`)
    ]).then(([bookRes, relatedRes, reviewsRes]) => {
      setBook(bookRes.data)
      setRelated(relatedRes.data)
      setReviews(reviewsRes.data)
    }).catch(() => navigate('/'))
      .finally(() => setLoading(false))

  }, [id, token, navigate])

  const handleAddToCart = async () => {
    if (!user) { navigate('/login'); return }
    try {
      await addToCart(book.id)
      setActionError('')
      setAddedToCart(true)
      setTimeout(() => setAddedToCart(false), 2000)
    } catch (err) {
      setActionError(err.response?.data?.error || 'Could not add to cart. Please try again.')
    }
  }

  const handleWishlist = async () => {
    if (!user) { navigate('/login'); return }
    try {
      await toggleWishlist(book.id)
      setActionError('')
    } catch {
      setActionError('Could not update wishlist. Please try again.')
    }
  }

  const handleReviewSubmit = async (e) => {
    e.preventDefault()
    if (!user) { navigate('/login'); return }
    if (review.rating === 0) { setReviewError('Please select a rating'); return }
    try {
      const res = await api.post('/reviews', { bookId: book.id, rating: review.rating, comment: review.comment },
        { headers: { Authorization: `Bearer ${token}` } })
      setReviews([res.data, ...reviews])
      setReview({ rating: 0, comment: '' })
      setReviewError('')
    } catch {
      setReviewError('Failed to submit review')
    }
  }

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>
  if (!book) return null

  const [bg, fg] = getCoverColor(book.id)

  const deliveryDate = () => {
    const d = new Date(); d.setDate(d.getDate() + 4)
    return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  return (
    <div className="page-wrap">
      {/* Breadcrumb */}
      <div className="breadcrumb-custom">
        <Link to="/">Home</Link> / <Link to="/">{book.category?.name}</Link> / {book.title}
      </div>

      <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
        {/* Book detail left */}
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
            <div className="book-detail-cover" style={{ background: bg, color: fg }}>
              {book.coverImage
                ? <img src={book.coverImage} alt={book.title} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 8 }} />
                : <span style={{ padding: 12, wordBreak: 'break-word', lineHeight: 1.3, fontSize: '1.1rem' }}>{book.title}</span>
              }
            </div>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{ color: 'var(--text-primary)', marginBottom: 6 }}>{book.title}</h2>
              <p style={{ color: 'var(--accent-blue)', marginBottom: 8 }}>by <strong>{book.author}</strong></p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 12 }}>{book.description}</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Published by <span style={{ color: 'var(--accent-blue)' }}>{book.publisher}</span>
              </p>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{book.format}</p>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8, flexWrap: 'wrap' }}>
                <span className="category-tag" style={{ fontSize: '0.8rem' }}>{book.category?.name}</span>
              </div>
              <div className="book-price" style={{ fontSize: '1.5rem', marginBottom: 4 }}>₹{book.price}</div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 8 }}>Delivery by {deliveryDate()}</p>
              {(book.stock ?? 1) > 0 && book.stock <= 5 && <p style={{ color: 'var(--accent-gold)', fontSize: '0.85rem', marginBottom: 8 }}>Only {book.stock} left in stock</p>}
              {(book.stock ?? 1) <= 0 && <p style={{ color: 'var(--accent-red)', fontSize: '0.85rem', marginBottom: 8 }}>Currently out of stock</p>}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button className="btn-primary-custom d-flex align-items-center gap-2" onClick={handleAddToCart}
                  disabled={(book.stock ?? 1) <= 0} style={(book.stock ?? 1) <= 0 ? { opacity: 0.5, cursor: 'not-allowed' } : {}}>
                  <i className="bi bi-cart-plus"></i>
                  {(book.stock ?? 1) <= 0 ? 'Out of stock' : addedToCart ? 'Added!' : 'Add to Cart'}
                </button>
                <button className="btn-secondary-custom d-flex align-items-center gap-2" onClick={handleWishlist}>
                  <i className={`bi bi-heart${inWishlist ? '-fill' : ''}`} style={inWishlist ? { color: 'var(--accent-red)' } : {}}></i>
                  {inWishlist ? 'Wishlisted' : 'Add to Wishlist'}
                </button>
              </div>

              {actionError && <div className="alert-custom mt-2" style={{ fontSize: '0.8rem' }}>{actionError}</div>}

              <div style={{ display: 'flex', gap: 24, marginTop: 20, flexWrap: 'wrap' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Language</div>
                  <div style={{ color: 'var(--text-primary)' }}>{book.language}</div>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Rating</div>
                  <StarDisplay rating={book.rating} />
                </div>
                <div style={{ fontSize: '0.85rem' }}>
                  <div style={{ color: 'var(--text-muted)' }}>Sells</div>
                  <div style={{ color: 'var(--text-primary)' }}>{book.sells} copies sold</div>
                </div>
              </div>
            </div>
          </div>

          {/* About the writer */}
          {book.aboutAuthor && (
            <div style={{ marginTop: 32 }}>
              <div className="section-title">About the writer</div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start', background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 16 }}>
                <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <i className="bi bi-person-fill" style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}></i>
                </div>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 6, color: 'var(--text-primary)' }}>{book.author}</div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>{book.aboutAuthor}</p>
                </div>
              </div>
            </div>
          )}

          {/* Reviews */}
          <div style={{ marginTop: 32 }}>
            <div className="section-title">Reviews</div>
            <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Leave Your Review</div>
              {reviewError && <div className="alert-custom mb-2" style={{ fontSize: '0.8rem' }}>{reviewError}</div>}
              <form onSubmit={handleReviewSubmit}>
                <div className="mb-2"><StarInput value={review.rating} onChange={r => setReview({ ...review, rating: r })} /></div>
                <div style={{ position: 'relative', marginBottom: 10 }}>
                  <textarea className="form-input" rows={3} maxLength={500}
                    placeholder="Share your thoughts about this book..."
                    value={review.comment}
                    onChange={e => setReview({ ...review, comment: e.target.value })} />
                  <span style={{ position: 'absolute', right: 8, bottom: 8, fontSize: '0.75rem', color: 'var(--text-muted)' }}>{review.comment.length}/500</span>
                </div>
                <button type="submit" className="btn-primary-custom">
                  Submit <i className="bi bi-arrow-right ms-1"></i>
                </button>
              </form>
            </div>

            {reviews.length === 0
              ? <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No reviews yet. Be the first!</p>
              : reviews.map(r => (
                <div key={r.id} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 12, marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem' }}>{r.user?.username}</span>
                    <StarDisplay rating={r.rating} size="0.85rem" />
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem', margin: 0 }}>{r.comment}</p>
                </div>
              ))
            }
          </div>
        </div>

        {/* Related reads sidebar */}
        <div style={{ width: 280, flexShrink: 0, position: 'sticky', top: 74, alignSelf: 'flex-start', maxHeight: 'calc(100vh - 90px)', overflowY: 'auto' }}>
          <div className="section-title">Related Reads</div>
          {related.map(rb => {
            const [rbg, rfg] = getCoverColor(rb.id)
            return (
              <div key={rb.id} className="related-book-card" onClick={() => navigate(`/book/${rb.id}`)}>
                <div className="related-cover" style={{ background: rbg, color: rfg }}>
                  <span style={{ padding: 4, wordBreak: 'break-word', lineHeight: 1.1 }}>{rb.title}</span>
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: 2 }}>{rb.title}</div>
                  <div style={{ color: 'var(--accent-blue)', fontSize: '0.75rem', marginBottom: 4 }}>{rb.author}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 4, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    {rb.description}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{rb.format}</div>
                  <div style={{ color: 'var(--accent-blue)', fontSize: '0.7rem' }}>{rb.category?.name}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>₹{rb.price}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Delivery by {deliveryDate()}</div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
