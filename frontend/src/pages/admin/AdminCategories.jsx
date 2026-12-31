import React, { useEffect, useState, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { useToast, Loading, errMsg } from './adminUtils.jsx'

const COLORS = ['#e74c3c', '#e67e22', '#d4a017', '#2ecc71', '#1abc9c', '#3498db', '#9b59b6', '#34495e', '#16a085', '#8e44ad', '#d35400', '#2980b9']
const colorFor = (id) => COLORS[id % COLORS.length]

export default function AdminCategories() {
  const [cats, setCats] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [adding, setAdding] = useState(false)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('name')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const { toastNode, notify } = useToast()

  const load = useCallback(async () => {
    try { setCats((await api.get('/admin/categories')).data) }
    catch (e) { notify(errMsg(e, 'Could not load categories'), true) }
    finally { setLoading(false) }
  }, [notify])
  useEffect(() => { load() }, [load])

  const totalBooks = useMemo(() => cats.reduce((s, c) => s + c.bookCount, 0), [cats])
  const maxBooks = useMemo(() => Math.max(1, ...cats.map(c => c.bookCount)), [cats])
  const emptyCount = useMemo(() => cats.filter(c => c.bookCount === 0).length, [cats])
  const biggest = useMemo(() => cats.reduce((b, c) => (c.bookCount > (b?.bookCount ?? -1) ? c : b), null), [cats])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = cats.filter(c => !q || c.name.toLowerCase().includes(q))
    if (sort === 'books') list.sort((a, b) => b.bookCount - a.bookCount || a.name.localeCompare(b.name))
    else if (sort === 'empty') list.sort((a, b) => a.bookCount - b.bookCount || a.name.localeCompare(b.name))
    else list.sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [cats, search, sort])

  const add = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setAdding(true)
    try { await api.post('/admin/categories', { name }); setName(''); notify('Category added'); load() }
    catch (err) { notify(errMsg(err), true) }
    finally { setAdding(false) }
  }
  const rename = async (id) => {
    if (!editName.trim()) return
    try { await api.put(`/admin/categories/${id}`, { name: editName }); setEditId(null); notify('Category renamed'); load() }
    catch (err) { notify(errMsg(err), true) }
  }
  const remove = async (c) => {
    if (!window.confirm(`Delete category "${c.name}"?`)) return
    try { await api.delete(`/admin/categories/${c.id}`); notify('Category deleted'); load() }
    catch (err) { notify(errMsg(err), true) }
  }

  if (loading) return <Loading />

  const stats = [
    { label: 'Categories', value: cats.length, icon: 'bi-tags' },
    { label: 'Books across them', value: totalBooks, icon: 'bi-book' },
    { label: 'Empty categories', value: emptyCount, icon: 'bi-inbox', warn: emptyCount > 0 },
    { label: 'Largest', value: biggest ? `${biggest.name} (${biggest.bookCount})` : '-', icon: 'bi-trophy', small: true },
  ]

  return (
    <div>
      <div className="admin-title"><h4>Categories</h4></div>

      <div className="admin-cards" style={{ marginBottom: 16 }}>
        {stats.map(s => (
          <div className="admin-stat" key={s.label}>
            <div className="label"><i className={`bi ${s.icon} me-1`} style={{ color: s.warn ? 'var(--accent-gold)' : 'var(--accent-blue)' }}></i>{s.label}</div>
            <div className="value" style={s.small ? { fontSize: '1.05rem', paddingTop: 6 } : {}}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-panel cat-toolbar">
        <form onSubmit={add} className="cat-add">
          <input className="admin-input" placeholder="New category name…" value={name} onChange={e => setName(e.target.value)} />
          <button className="admin-btn primary" type="submit" disabled={adding || !name.trim()}><i className="bi bi-plus-lg me-1"></i>Add</button>
        </form>
        <div className="cat-filters">
          <div style={{ position: 'relative' }}>
            <i className="bi bi-search" style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontSize: '0.8rem' }}></i>
            <input className="admin-input" style={{ paddingLeft: 30, width: 200 }} placeholder="Search categories…" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="admin-input" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="name">Sort: A–Z</option>
            <option value="books">Sort: Most books</option>
            <option value="empty">Sort: Fewest books</option>
          </select>
        </div>
      </div>

      {shown.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 50, color: 'var(--text-secondary)' }}>
          <i className="bi bi-tags" style={{ fontSize: '2.5rem', color: 'var(--text-muted)' }}></i>
          <p className="mt-2">{cats.length === 0 ? 'No categories yet. Add your first one above.' : 'No categories match your search.'}</p>
        </div>
      ) : (
        <div className="cat-grid">
          {shown.map(c => {
            const editing = editId === c.id
            const pct = Math.round((c.bookCount / maxBooks) * 100)
            const share = totalBooks ? Math.round((c.bookCount / totalBooks) * 100) : 0
            return (
              <div className="cat-card" key={c.id}>
                <div className="cat-top">
                  <div className="cat-icon" style={{ background: colorFor(c.id) }}>{c.name[0]?.toUpperCase()}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    {editing ? (
                      <input autoFocus className="admin-input" style={{ width: '100%' }} value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') rename(c.id); if (e.key === 'Escape') setEditId(null) }} />
                    ) : (
                      <div className="cat-name" title={c.name}>{c.name}</div>
                    )}
                    <div className="cat-sub">
                      {c.bookCount === 0
                        ? <span className="admin-pill pill-gold">Empty</span>
                        : <>{c.bookCount} {c.bookCount === 1 ? 'book' : 'books'} · {share}% of catalogue</>}
                    </div>
                  </div>
                </div>

                <div className="bar-track" style={{ height: 8, flex: "none" }}><div className="bar-fill" style={{ width: `${pct}%`, background: colorFor(c.id) }} /></div>

                <div className="cat-actions">
                  {editing ? (
                    <>
                      <button className="admin-btn primary" onClick={() => rename(c.id)}>Save</button>
                      <button className="admin-btn" onClick={() => setEditId(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <Link className="admin-btn" style={{ textDecoration: 'none' }} to={`/admin/books?category=${c.id}`}>
                        <i className="bi bi-box-arrow-up-right me-1"></i>View books
                      </Link>
                      <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                        <button className="admin-btn" title="Rename" onClick={() => { setEditId(c.id); setEditName(c.name) }}><i className="bi bi-pencil"></i></button>
                        <button className="admin-btn danger" disabled={c.bookCount > 0}
                          title={c.bookCount > 0 ? 'Move or delete its books first' : 'Delete category'}
                          onClick={() => remove(c)}><i className="bi bi-trash"></i></button>
                      </span>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
      {toastNode}
    </div>
  )
}
