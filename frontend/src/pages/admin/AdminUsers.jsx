import React, { useEffect, useState, useCallback, useMemo } from 'react'
import api from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import Pager from './Pager.jsx'
import { money, dateTime, useToast, Loading, errMsg } from './adminUtils.jsx'

export default function AdminUsers() {
  const { user: me } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 15
  const { toastNode, notify } = useToast()

  const load = useCallback(async () => {
    try { setUsers((await api.get('/admin/users')).data) }
    catch (e) { notify(errMsg(e, 'Could not load users'), true) }
    finally { setLoading(false) }
  }, [notify])
  useEffect(() => { load() }, [load])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter(u => !q || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
  }, [users, search])

  useEffect(() => { setPage(1) }, [search])
  const pageRows = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const changeRole = async (u) => {
    const role = u.role === 'ADMIN' ? 'USER' : 'ADMIN'
    if (!window.confirm(role === 'ADMIN' ? `Give ${u.email} full admin access?` : `Remove admin access from ${u.email}?`)) return
    try { await api.put(`/admin/users/${u.id}/role`, { role }); notify('Role updated'); load() }
    catch (e) { notify(errMsg(e), true) }
  }

  if (loading) return <Loading />
  return (
    <div>
      <div className="admin-title"><h4>Users <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({shown.length})</span></h4>
        <input className="admin-input" style={{ minWidth: 240 }} placeholder="Search name or email…" value={search} onChange={e => setSearch(e.target.value)} /></div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Joined</th><th>Orders</th><th>Total spent</th><th>Gift pts</th><th>Role</th><th></th></tr></thead>
          <tbody>
            {pageRows.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td><td>{u.username}</td><td>{u.email}</td><td style={{ whiteSpace: 'nowrap' }}>{dateTime(u.createdAt)}</td>
                <td>{u.orderCount}</td><td>{money(u.totalSpent)}</td><td>{u.giftPoints}</td>
                <td><span className={`admin-pill ${u.role === 'ADMIN' ? 'pill-gold' : 'pill-gray'}`}>{u.role}</span></td>
                <td>{u.id !== me?.id && <button className="admin-btn" onClick={() => changeRole(u)}>{u.role === 'ADMIN' ? 'Remove admin' : 'Make admin'}</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={shown.length} pageSize={PAGE_SIZE} onChange={setPage} />
      {toastNode}
    </div>
  )
}
