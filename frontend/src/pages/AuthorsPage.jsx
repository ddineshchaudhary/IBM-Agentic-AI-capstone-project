import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import BookCard from '../components/BookCard'
import api from '../services/api'

const PAGE_SIZE = 12
const AVATAR_COLORS = ['#e74c3c', '#e67e22', '#d4a017', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#34495e', '#16a085', '#8e44ad', '#d35400', '#2980b9']

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
const colorFor = (name) => AVATAR_COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % AVATAR_COLORS.length]
// Sort and group by surname (last word), like a library
const surnameLetter = (name) => (name.trim().split(/\s+/).pop()[0] || '#').toUpperCase()

export default function AuthorsPage() {
  const [allBooks, setAllBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    api.get('/books').then(r => setAllBooks(r.data)).catch(() => {}).finally(() => setLoading(false))
  }, [])

  // One entry per author, with their books, categories and average rating
  const authors = useMemo(() => {
    const map = new Map()
    allBooks.forEach(b => {
      if (!map.has(b.author)) map.set(b.author, { name: b.author, books: [] })
      map.get(b.author).books.push(b)
    })
    return [...map.values()].map(a => ({
      ...a,
      categories: [...new Set(a.books.map(b => b.category?.name).filter(Boolean))],
      avgRating: a.books.reduce((s, b) => s + (b.rating || 0), 0) / a.books.length,
    })).sort((a, b) => {
      const sa = a.name.trim().split(/\s+/).pop(), sb = b.name.trim().split(/\s+/).pop()
      return sa.localeCompare(sb) || a.name.localeCompare(b.name)
    })
  }, [allBooks])

  const lettersWithAuthors = useMemo(() => new Set(authors.map(a => surnameLetter(a.name))), [authors])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return authors.filter(a =>
      (!q || a.name.toLowerCase().includes(q)) && (!letter || surnameLetter(a.name) === letter))
  }, [authors, query, letter])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  useEffect(() => { setPage(1) }, [query, letter])
  useEffect(() => { window.scrollTo({ top: 0 }) }, [selected, safePage])

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>

  // ───── one author ─────
  if (selected) {
    const a = authors.find(x => x.name === selected)
    if (!a) { setSelected(null); return null }
    const about = a.books.find(b => b.aboutAuthor)?.aboutAuthor
    return (
      <div className="page-wrap">
        <button className="back-link" onClick={() => setSelected(null)}><i className="bi bi-arrow-left me-1"></i>All authors</button>
        <div className="author-hero">
          <div className="author-avatar lg" style={{ background: colorFor(a.name) }}>{initials(a.name)}</div>
          <div style={{ flex: 1, minWidth: 240 }}>
            <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{a.name}</h3>
            {about && <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0', fontSize: '0.9rem', maxWidth: 720 }}>{about}</p>}
            <div className="stat-chips">
              <span className="stat-chip"><b>{a.books.length}</b> {a.books.length === 1 ? 'book' : 'books'}</span>
              <span className="stat-chip"><b>{a.avgRating.toFixed(1)}</b> ★ average rating</span>
              {a.categories.map(c => <span key={c} className="mini-tag" style={{ alignSelf: 'center' }}>{c}</span>)}
            </div>
          </div>
        </div>
        <div className="section-title">Books by {a.name}</div>
        <div className="card-grid">{a.books.map(b => <BookCard key={b.id} book={b} />)}</div>
      </div>
    )
  }

  // ───── all authors ─────
  return (
    <div className="page-wrap">
      <div className="breadcrumb-custom"><Link to="/">Home</Link> / Authors</div>
      <div className="page-head">
        <div>
          <h3>Writers</h3>
          <p>{authors.length} authors · {allBooks.length} books</p>
        </div>
        <div style={{ position: 'relative', width: 300, maxWidth: '100%' }}>
          <i className="bi bi-search" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}></i>
          <input className="search-input" style={{ paddingLeft: 34, width: '100%' }} placeholder="Search authors…" value={query} onChange={e => setQuery(e.target.value)} />
        </div>
      </div>

      <div className="az-bar">
        <button className={`az-chip ${letter === '' ? 'active' : ''}`} onClick={() => setLetter('')}>All</button>
        {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => (
          <button key={l} className={`az-chip ${letter === l ? 'active' : ''}`} disabled={!lettersWithAuthors.has(l)} onClick={() => setLetter(l)}>{l}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-secondary)' }}>
          <i className="bi bi-person-x" style={{ fontSize: '3rem', color: 'var(--text-muted)' }}></i>
          <p className="mt-3">No authors match your search.</p>
        </div>
      ) : (
        <>
          <div className="author-grid">
            {pageItems.map(a => (
              <button key={a.name} className="author-card" onClick={() => setSelected(a.name)}>
                <div className="author-avatar" style={{ background: colorFor(a.name) }}>{initials(a.name)}</div>
                <div style={{ minWidth: 0 }}>
                  <div className="author-name">{a.name}</div>
                  <div className="author-meta">{a.books.length} {a.books.length === 1 ? 'book' : 'books'} · {a.avgRating.toFixed(1)} ★</div>
                  <div className="author-tags">{a.categories.slice(0, 2).map(c => <span key={c} className="mini-tag">{c}</span>)}</div>
                </div>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pager">
              <button disabled={safePage === 1} onClick={() => setPage(safePage - 1)}><i className="bi bi-chevron-left"></i></button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                <button key={p} className={p === safePage ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
              ))}
              <button disabled={safePage === totalPages} onClick={() => setPage(safePage + 1)}><i className="bi bi-chevron-right"></i></button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
