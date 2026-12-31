import React, { useEffect, useState, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import api from '../../services/api'
import Pager from './Pager.jsx'
import { money, StockPill, useToast, Loading, errMsg, LOW_STOCK } from './adminUtils.jsx'

const EMPTY = {
  title: '', author: '', price: '', stock: 10, categoryId: '', format: 'Paperback', language: 'English',
  publisher: '', description: '', aboutAuthor: '', coverImage: '',
  isFeatured: false, isBestseller: false, isNewLaunch: false, active: true
}

export default function AdminBooks() {
  const [books, setBooks] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchParams] = useSearchParams()
  const [catFilter, setCatFilter] = useState(searchParams.get('category') || '')
  const [stockFilter, setStockFilter] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 15
  const [editing, setEditing] = useState(null) // null | {id?, ...fields}
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [stockEdits, setStockEdits] = useState({})
  const { toastNode, notify } = useToast()

  const load = useCallback(async () => {
    try {
      const [b, c] = await Promise.all([api.get('/admin/books'), api.get('/admin/categories')])
      setBooks(b.data); setCategories(c.data)
    } catch (e) { notify(errMsg(e, 'Could not load books'), true) }
    finally { setLoading(false) }
  }, [notify])
  useEffect(() => { load() }, [load])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return books.filter(b => {
      if (q && !(b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q))) return false
      if (catFilter && String(b.category?.id) !== catFilter) return false
      const st = b.stock ?? 0
      if (stockFilter === 'out' && st !== 0) return false
      if (stockFilter === 'low' && !(st > 0 && st <= LOW_STOCK)) return false
      if (stockFilter === 'ok' && st <= LOW_STOCK) return false
      if (stockFilter === 'hidden' && b.active !== false) return false
      return true
    })
  }, [books, search, catFilter, stockFilter])

  useEffect(() => { setPage(1) }, [search, catFilter, stockFilter])
  const pageRows = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const openNew = () => { setFormError(''); setEditing({ ...EMPTY, categoryId: categories[0]?.id || '' }) }
  const openEdit = (b) => {
    setFormError('')
    setEditing({
      id: b.id, title: b.title || '', author: b.author || '', price: b.price ?? '', stock: b.stock ?? 0,
      categoryId: b.category?.id || '', format: b.format || '', language: b.language || 'English',
      publisher: b.publisher || '', description: b.description || '', aboutAuthor: b.aboutAuthor || '',
      coverImage: b.coverImage || '', isFeatured: !!b.isFeatured, isBestseller: !!b.isBestseller,
      isNewLaunch: !!b.isNewLaunch, active: b.active !== false
    })
  }

  const save = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!editing.title.trim()) return setFormError('Title is required')
    if (!editing.author.trim()) return setFormError('Author is required')
    if (editing.price === '' || Number(editing.price) < 0) return setFormError('Enter a valid price')
    if (editing.stock === '' || Number(editing.stock) < 0 || !Number.isInteger(Number(editing.stock))) return setFormError('Stock must be a whole number, 0 or more')
    if (!editing.categoryId) return setFormError('Pick a category')
    const { id, ...payload } = editing
    payload.price = Number(payload.price)
    payload.stock = Number(payload.stock)
    setSaving(true)
    try {
      if (id) await api.put(`/admin/books/${id}`, payload)
      else await api.post('/admin/books', payload)
      setEditing(null)
      notify(id ? 'Book updated' : 'Book added')
      load()
    } catch (err) { setFormError(errMsg(err, 'Could not save the book')) }
    finally { setSaving(false) }
  }

  const saveStock = async (b) => {
    const val = stockEdits[b.id]
    if (val === undefined || val === '') return
    try {
      const r = await api.patch(`/admin/books/${b.id}/stock`, { stock: Number(val) })
      setBooks(books.map(x => x.id === b.id ? r.data : x))
      setStockEdits(({ [b.id]: _, ...rest }) => rest)
      notify(`Stock updated for "${b.title}"`)
    } catch (err) { notify(errMsg(err, 'Could not update stock'), true) }
  }

  const bump = async (b, delta) => {
    try {
      const r = await api.patch(`/admin/books/${b.id}/stock`, { stock: Math.max(0, (b.stock ?? 0) + delta) })
      setBooks(books.map(x => x.id === b.id ? r.data : x))
    } catch (err) { notify(errMsg(err, 'Could not update stock'), true) }
  }

  const toggleActive = async (b) => {
    try {
      const r = await api.put(`/admin/books/${b.id}`, { active: b.active === false })
      setBooks(books.map(x => x.id === b.id ? r.data : x))
      notify(b.active === false ? 'Book is visible in the store again' : 'Book hidden from the store')
    } catch (err) { notify(errMsg(err), true) }
  }

  const remove = async (b) => {
    if (!window.confirm(`Delete "${b.title}"?\n\nIf this book was ever ordered it will be hidden instead, so order history stays intact.`)) return
    try {
      const r = await api.delete(`/admin/books/${b.id}`)
      notify(r.data.message)
      load()
    } catch (err) { notify(errMsg(err, 'Could not delete the book'), true) }
  }

  const set = (k, v) => setEditing(prev => ({ ...prev, [k]: v }))

  if (loading) return <Loading />

  return (
    <div>
      <div className="admin-title">
        <h4>Books & Stock <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({shown.length} of {books.length})</span></h4>
        <button className="admin-btn primary" onClick={openNew}><i className="bi bi-plus-lg me-1"></i>Add new book</button>
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
        <input className="admin-input" style={{ minWidth: 240 }} placeholder="Search title or author…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="admin-input" value={catFilter} onChange={e => setCatFilter(e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="admin-input" value={stockFilter} onChange={e => setStockFilter(e.target.value)}>
          <option value="">Any stock level</option>
          <option value="out">Out of stock</option>
          <option value="low">Low stock (1–{LOW_STOCK})</option>
          <option value="ok">Well stocked</option>
          <option value="hidden">Hidden from store</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>ID</th><th>Title</th><th>Author</th><th>Category</th><th>Price</th><th>Sold</th><th>Stock</th><th>Update stock</th><th>Store</th><th></th></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={10} style={{ color: 'var(--text-secondary)', textAlign: 'center', padding: 24 }}>No books match.</td></tr>}
            {pageRows.map(b => (
              <tr key={b.id} style={b.active === false ? { opacity: 0.55 } : {}}>
                <td>{b.id}</td>
                <td style={{ maxWidth: 220 }}><div style={{ fontWeight: 600 }}>{b.title}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {b.isFeatured && 'Featured · '}{b.isBestseller && 'Bestseller · '}{b.isNewLaunch && 'New launch'}
                  </div></td>
                <td>{b.author}</td>
                <td>{b.category?.name}</td>
                <td>{money(b.price)}</td>
                <td>{b.sells ?? 0}</td>
                <td><StockPill stock={b.stock ?? 0} /></td>
                <td>
                  <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                    <button className="admin-btn" onClick={() => bump(b, -1)} title="−1">−</button>
                    <input type="number" min={0} className="admin-input" style={{ width: 70 }} placeholder={b.stock ?? 0}
                      value={stockEdits[b.id] ?? ''}
                      onChange={e => setStockEdits({ ...stockEdits, [b.id]: e.target.value })}
                      onKeyDown={e => e.key === 'Enter' && saveStock(b)} />
                    <button className="admin-btn" onClick={() => bump(b, 1)} title="+1">+</button>
                    <button className="admin-btn primary" disabled={stockEdits[b.id] === undefined || stockEdits[b.id] === ''} onClick={() => saveStock(b)}>Set</button>
                  </div>
                </td>
                <td>{b.active === false ? <span className="admin-pill pill-gray">Hidden</span> : <span className="admin-pill pill-green">Live</span>}</td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  <button className="admin-btn" onClick={() => openEdit(b)}><i className="bi bi-pencil"></i></button>{' '}
                  <button className="admin-btn" onClick={() => toggleActive(b)} title={b.active === false ? 'Show in store' : 'Hide from store'}>
                    <i className={`bi ${b.active === false ? 'bi-eye' : 'bi-eye-slash'}`}></i></button>{' '}
                  <button className="admin-btn danger" onClick={() => remove(b)}><i className="bi bi-trash"></i></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={shown.length} pageSize={PAGE_SIZE} onChange={setPage} />

      {editing && (
        <div className="admin-modal-bg" onMouseDown={(e) => e.target === e.currentTarget && setEditing(null)}>
          <form className="admin-modal" onSubmit={save}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
              <h5 style={{ margin: 0, color: 'var(--text-primary)' }}>{editing.id ? `Edit book #${editing.id}` : 'Add new book'}</h5>
              <button type="button" className="admin-btn" onClick={() => setEditing(null)}>✕</button>
            </div>
            {formError && <div className="alert-custom mb-3">{formError}</div>}
            <div className="admin-grid2">
              <div className="admin-field full"><label>Title *</label><input className="admin-input" value={editing.title} onChange={e => set('title', e.target.value)} /></div>
              <div className="admin-field"><label>Author *</label><input className="admin-input" value={editing.author} onChange={e => set('author', e.target.value)} /></div>
              <div className="admin-field"><label>Publisher</label><input className="admin-input" value={editing.publisher} onChange={e => set('publisher', e.target.value)} /></div>
              <div className="admin-field"><label>Price (₹) *</label><input type="number" min={0} step="0.01" className="admin-input" value={editing.price} onChange={e => set('price', e.target.value)} /></div>
              <div className="admin-field"><label>Stock (copies) *</label><input type="number" min={0} step={1} className="admin-input" value={editing.stock} onChange={e => set('stock', e.target.value)} /></div>
              <div className="admin-field"><label>Category *</label>
                <select className="admin-input" value={editing.categoryId} onChange={e => set('categoryId', e.target.value)}>
                  <option value="">Select…</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select></div>
              <div className="admin-field"><label>Format</label>
                <select className="admin-input" value={editing.format} onChange={e => set('format', e.target.value)}>
                  <option value="">—</option><option>Paperback</option><option>Hardcover</option><option>eBook</option>
                </select></div>
              <div className="admin-field"><label>Language</label><input className="admin-input" value={editing.language} onChange={e => set('language', e.target.value)} /></div>
              <div className="admin-field"><label>Cover image URL</label><input className="admin-input" placeholder="https://…" value={editing.coverImage} onChange={e => set('coverImage', e.target.value)} /></div>
              <div className="admin-field full"><label>Description</label><textarea rows={3} className="admin-input" value={editing.description} onChange={e => set('description', e.target.value)} /></div>
              <div className="admin-field full"><label>About the author</label><textarea rows={2} className="admin-input" value={editing.aboutAuthor} onChange={e => set('aboutAuthor', e.target.value)} /></div>
              <div className="full" style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                {[['isFeatured', 'Featured (recommended)'], ['isBestseller', 'Bestseller'], ['isNewLaunch', 'New launch'], ['active', 'Visible in store']].map(([k, label]) => (
                  <label key={k} style={{ display: 'flex', gap: 6, alignItems: 'center', cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!editing[k]} onChange={e => set(k, e.target.checked)} />{label}
                  </label>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
              <button type="button" className="admin-btn" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" className="admin-btn primary" disabled={saving}>{saving ? 'Saving…' : editing.id ? 'Save changes' : 'Add book'}</button>
            </div>
          </form>
        </div>
      )}
      {toastNode}
    </div>
  )
}
