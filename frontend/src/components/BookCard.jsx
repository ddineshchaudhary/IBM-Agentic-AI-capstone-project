import React from 'react'
import { useNavigate } from 'react-router-dom'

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

export default function BookCard({ book }) {
  const navigate = useNavigate()
  const [bg, fg] = getCoverColor(book.id)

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
        <div className="book-delivery">Delivery by {formatDelivery()}</div>
      </div>
    </div>
  )
}
