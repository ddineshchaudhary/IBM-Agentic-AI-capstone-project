import React, { useState, useEffect, useCallback } from 'react'
import api from '../services/api'
import BookCard from '../components/BookCard'
import { useAuth } from '../context/AuthContext'

const CATEGORIES_MENU = [
  'All', 'Romance', 'Mystery', 'Science Fiction', 'Fantasy', 'Historical',
  'Biography', 'Self Help', 'Memoir', 'Travel', 'Cooking', 'Children',
  'Young Adult', 'Comics & Graphic Novels', 'Poetry', 'Drama', 'Science',
  'Philosophy', 'Religion', 'Language Learning', 'Non-Fiction'
]

export default function CataloguePage() {
  const { user, token } = useAuth()
  const [books, setBooks] = useState([])
  const [recommended, setRecommended] = useState([])
  const [bestsellers, setBestsellers] = useState([])
  const [newLaunches, setNewLaunches] = useState([])
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [filters, setFilters] = useState({ search: '', format: '', language: '', priceRange: '' })
  const [sortBy, setSortBy] = useState('relevance')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {})
  }, [])

  const fetchRecommended = useCallback(() => {
    const headers = token ? { Authorization: `Bearer ${token}` } : {}
    api.get('/books/recommended', { headers }).then(r => setRecommended(r.data)).catch(() => {})
    api.get('/books/bestsellers').then(r => setBestsellers(r.data)).catch(() => {})
    api.get('/books/new-launches').then(r => setNewLaunches(r.data)).catch(() => {})
  }, [token])

  useEffect(() => { fetchRecommended() }, [fetchRecommended])

  const fetchBooks = useCallback(() => {
    setLoading(true)
    const params = {}
    if (selectedCategory !== 'All') {
      const cat = categories.find(c => c.name === selectedCategory)
      if (cat) params.categoryId = cat.id
    }
    if (filters.format) params.format = filters.format
    if (filters.language) params.language = filters.language
    if (filters.priceRange === '0-200') { params.minPrice = 0; params.maxPrice = 200 }
    else if (filters.priceRange === '200-500') { params.minPrice = 200; params.maxPrice = 500 }
    else if (filters.priceRange === '500+') { params.minPrice = 500 }
    if (filters.search) params.search = filters.search

    api.get('/books', { params })
      .then(r => setBooks(r.data))
      .catch(() => setBooks([]))
      .finally(() => setLoading(false))
  }, [selectedCategory, filters, categories])

  useEffect(() => { if (categories.length > 0 || selectedCategory === 'All') fetchBooks() }, [fetchBooks])

  const isFiltered = selectedCategory !== 'All' || filters.search || filters.format || filters.language || filters.priceRange || sortBy !== 'relevance'

  const sortedBooks = [...books].sort((a, b) => {
    if (sortBy === 'price-asc') return (a.price || 0) - (b.price || 0)
    if (sortBy === 'price-desc') return (b.price || 0) - (a.price || 0)
    if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0)
    return 0 // relevance: keep API order
  })

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 60px)' }}>
      {/* Sidebar */}
      <div className="sidebar d-none d-md-block">
        <div style={{ padding: '16px 0' }}>
          {CATEGORIES_MENU.map(cat => (
            <button key={cat} className={`sidebar-item ${selectedCategory === cat ? 'active' : ''}`}
              onClick={() => setSelectedCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex: 1, padding: '20px', overflowY: 'auto' }}>
        {/* Filter bar */}
        <div className="filter-bar">
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <i className="bi bi-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', zIndex: 1 }}></i>
            <input className="search-input" style={{ paddingLeft: 32 }}
              placeholder="Search you want to read here"
              value={filters.search}
              onChange={e => setFilters({ ...filters, search: e.target.value })} />
          </div>
          <select className="filter-select" value={filters.language} onChange={e => setFilters({ ...filters, language: e.target.value })}>
            <option value="">Language: All</option>
            <option value="English">English</option>
          </select>
          <select className="filter-select" value={filters.format} onChange={e => setFilters({ ...filters, format: e.target.value })}>
            <option value="">Format: All</option>
            <option value="Paperback">Paperback</option>
            <option value="Hardcover">Hardcover</option>
            <option value="eBook">eBook</option>
          </select>
          <select className="filter-select" value={filters.priceRange} onChange={e => setFilters({ ...filters, priceRange: e.target.value })}>
            <option value="">Price Range: All</option>
            <option value="0-200">Under ₹200</option>
            <option value="200-500">₹200 - ₹500</option>
            <option value="500+">Above ₹500</option>
          </select>
          <select className="filter-select" style={{ minWidth: 130 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="relevance">Sort by: Relevance</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        {/* Mobile category select */}
        <div className="d-md-none mb-3">
          <select className="filter-select w-100" value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
            {CATEGORIES_MENU.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>
        ) : isFiltered ? (
          <div>
            <div className="section-title">{selectedCategory !== 'All' ? selectedCategory : 'Search Results'} ({sortedBooks.length} books)</div>
            {sortedBooks.length === 0
              ? <p style={{ color: 'var(--text-secondary)' }}>No books found. Try different filters.</p>
              : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                  {sortedBooks.map(book => <BookCard key={book.id} book={book} />)}
                </div>
            }
          </div>
        ) : (
          <>
            {recommended.length > 0 && (
              <div className="mb-4">
                <div className="section-title">Recommended for You</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                  {recommended.slice(0, 6).map(book => <BookCard key={book.id} book={book} />)}
                </div>
              </div>
            )}
            {bestsellers.length > 0 && (
              <div className="mb-4">
                <div className="section-title">Bestsellers this Month</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                  {bestsellers.slice(0, 6).map(book => <BookCard key={book.id} book={book} />)}
                </div>
              </div>
            )}
            {newLaunches.length > 0 && (
              <div className="mb-4">
                <div className="section-title">New Launches</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 12 }}>
                  {newLaunches.slice(0, 6).map(book => <BookCard key={book.id} book={book} />)}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
