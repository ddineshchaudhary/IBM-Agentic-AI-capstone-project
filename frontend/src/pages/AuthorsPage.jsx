import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import BookCard from '../components/BookCard'
import api from '../services/api'

export default function AuthorsPage() {
  const navigate = useNavigate()
  const [authors, setAuthors] = useState([])
  const [selectedAuthor, setSelectedAuthor] = useState(null)
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/books/authors')
      .then(r => setAuthors(r.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleAuthorClick = (author) => {
    setSelectedAuthor(author)
    api.get('/books/by-author', { params: { author } })
      .then(r => setBooks(r.data)).catch(() => setBooks([]))
  }

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 20 }}>
      <div className="breadcrumb-custom"><Link to="/">Home</Link> / Authors</div>
      <h4 style={{ color: 'var(--text-primary)', marginBottom: 20 }}>My Writers</h4>

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        <div style={{ width: 220 }}>
          <div className="section-title">Authors</div>
          {authors.map(author => (
            <button key={author} className={`sidebar-item ${selectedAuthor === author ? 'active' : ''}`}
              onClick={() => handleAuthorClick(author)}>
              <i className="bi bi-person-fill me-2" style={{ fontSize: '0.75rem' }}></i>
              {author}
            </button>
          ))}
        </div>
        <div style={{ flex: 1 }}>
          {selectedAuthor ? (
            <>
              <div className="section-title">Books by {selectedAuthor} ({books.length})</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                {books.map(book => <BookCard key={book.id} book={book} />)}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
              <i className="bi bi-person-lines-fill" style={{ fontSize: '3rem', color: 'var(--text-muted)' }}></i>
              <p className="mt-3">Select an author to see their books</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
