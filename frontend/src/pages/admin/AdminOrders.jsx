import React, { useEffect, useState, useMemo, useCallback } from 'react'
import api from '../../services/api'
import Pager from './Pager.jsx'
import { money, dateTime, StatusPill, useToast, Loading, errMsg, ORDER_STATUSES } from './adminUtils.jsx'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('')
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(null)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 12
  const { toastNode, notify } = useToast()

  const load = useCallback(async () => {
    try { setOrders((await api.get('/admin/orders')).data) }
    catch (e) { notify(errMsg(e, 'Could not load orders'), true) }
    finally { setLoading(false) }
  }, [notify])
  useEffect(() => { load() }, [load])

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders.filter(o =>
      (!filter || o.status === filter) &&
      (!q || String(o.id) === q.replace('#', '') || o.customerName?.toLowerCase().includes(q) || o.customerEmail?.toLowerCase().includes(q)))
  }, [orders, filter, search])

  useEffect(() => { setPage(1) }, [filter, search])
  const pageRows = shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const counts = useMemo(() => {
    const c = { '': orders.length }
    ORDER_STATUSES.forEach(s => { c[s] = orders.filter(o => o.status === s).length })
    return c
  }, [orders])

  const changeStatus = async (o, status) => {
    if (status === o.status) return
    if (status === 'CANCELLED' && !window.confirm(`Cancel order #${o.id}?\n\nThe books go back into stock and any gift points are refunded. This cannot be undone.`)) return
    try {
      const r = await api.put(`/admin/orders/${o.id}/status`, { status })
      setOrders(orders.map(x => x.id === o.id ? r.data : x))
      notify(`Order #${o.id} is now ${status}`)
    } catch (e) { notify(errMsg(e, 'Could not update the order'), true) }
  }

  if (loading) return <Loading />

  return (
    <div>
      <div className="admin-title"><h4>Orders <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({shown.length})</span></h4>
        <button className="admin-btn" onClick={load}><i className="bi bi-arrow-clockwise me-1"></i>Refresh</button></div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, alignItems: 'center' }}>
        {['', ...ORDER_STATUSES].map(s => (
          <button key={s || 'all'} className={`admin-btn ${filter === s ? 'primary' : ''}`} onClick={() => setFilter(s)}>
            {s || 'All'} ({counts[s]})
          </button>
        ))}
        <input className="admin-input" style={{ minWidth: 220, marginLeft: 'auto' }} placeholder="Search order #, name or email…" value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Order</th><th>Customer</th><th>Placed</th><th>Items</th><th>Payment</th><th>Total</th><th>Status</th><th>Change status</th><th></th></tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No orders found.</td></tr>}
            {pageRows.map(o => (
              <React.Fragment key={o.id}>
                <tr>
                  <td><b>#{o.id}</b></td>
                  <td>{o.customerName}<div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{o.customerEmail}</div></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{dateTime(o.createdAt)}</td>
                  <td>{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td>{o.paymentMethod}</td>
                  <td>{money(o.totalAmount)}</td>
                  <td><StatusPill status={o.status} /></td>
                  <td>
                    <select className="admin-input" value={o.status} disabled={o.status === 'CANCELLED'} onChange={e => changeStatus(o, e.target.value)}>
                      {ORDER_STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td><button className="admin-btn" onClick={() => setOpen(open === o.id ? null : o.id)}>{open === o.id ? 'Hide' : 'Details'}</button></td>
                </tr>
                {open === o.id && (
                  <tr><td colSpan={9} style={{ background: 'var(--bg-primary)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20, padding: 6 }}>
                      <div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 6 }}>ITEMS</div>
                        {o.items.map((i, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '3px 0' }}>
                            <span>{i.title} × {i.quantity}</span><span>{money(i.price * i.quantity)}</span>
                          </div>
                        ))}
                        <hr style={{ borderColor: 'var(--border-color)' }} />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}><span>Subtotal</span><span>{money(o.subtotalAmount)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}><span>Tax</span><span>{money(o.tax)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}><span>Discount {o.couponCode ? `(${o.couponCode})` : ''}{o.giftPointsUsed ? ` + ${o.giftPointsUsed} pts` : ''}</span><span>−{money(o.discountAmount)}</span></div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}><span>Total</span><span>{money(o.totalAmount)}</span></div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 6 }}>SHIP TO</div>
                        <div>{o.shipName}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{o.shipAddress}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Phone: {o.shipPhone || '-'}</div>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 8 }}>Est. delivery: {o.estimatedDelivery || '-'}</div>
                      </div>
                    </div>
                  </td></tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={shown.length} pageSize={PAGE_SIZE} onChange={setPage} />
      {toastNode}
    </div>
  )
}
