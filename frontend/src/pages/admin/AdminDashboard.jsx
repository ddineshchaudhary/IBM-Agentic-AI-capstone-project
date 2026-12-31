import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../../services/api'
import { money, dateTime, StatusPill, Loading, errMsg } from './adminUtils.jsx'

export default function AdminDashboard() {
  const [s, setS] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api.get('/admin/stats').then(r => setS(r.data)).catch(e => setError(errMsg(e, 'Could not load dashboard')))
  }, [])

  if (error) return <div className="alert-custom">{error}</div>
  if (!s) return <Loading />

  const maxRev = Math.max(1, ...s.dailyRevenue.map(d => Number(d.revenue)))
  const maxUnits = Math.max(1, ...s.topBooks.map(b => b.unitsSold))
  const cards = [
    { label: 'Total revenue', value: money(s.revenue), icon: 'bi-currency-rupee', color: 'var(--accent-green)' },
    { label: 'Total orders', value: s.totalOrders, icon: 'bi-receipt', color: 'var(--accent-blue)' },
    { label: 'Orders to fulfil', value: s.pendingOrders, icon: 'bi-truck', color: 'var(--accent-gold)' },
    { label: 'Customers', value: s.totalUsers, icon: 'bi-people', color: 'var(--accent-blue)' },
    { label: 'Books in store', value: s.totalBooks, icon: 'bi-book', color: 'var(--accent-blue)' },
    { label: 'Low stock', value: s.lowStockCount, icon: 'bi-exclamation-triangle', color: 'var(--accent-gold)' },
    { label: 'Out of stock', value: s.outOfStockCount, icon: 'bi-x-octagon', color: 'var(--accent-red)' },
  ]

  return (
    <div>
      <div className="admin-title"><h4>Dashboard</h4></div>

      <div className="admin-cards">
        {cards.map(c => (
          <div className="admin-stat" key={c.label}>
            <div className="label"><i className={`bi ${c.icon} me-1`} style={{ color: c.color }}></i>{c.label}</div>
            <div className="value">{c.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        <div className="admin-panel">
          <h6>Revenue — last 7 days</h6>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 150 }}>
            {s.dailyRevenue.map(d => (
              <div key={d.date} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}
                title={`${d.date}: ${money(d.revenue)} (${d.orders} orders)`}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', marginBottom: 2 }}>{Number(d.revenue) > 0 ? money(d.revenue) : ''}</div>
                <div style={{ width: '100%', background: 'var(--accent-blue)', borderRadius: '4px 4px 0 0', height: `${(Number(d.revenue) / maxRev) * 100}%`, minHeight: Number(d.revenue) > 0 ? 3 : 1, opacity: Number(d.revenue) > 0 ? 1 : 0.25 }} />
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>{new Date(d.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel">
          <h6>Orders by status</h6>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {Object.entries(s.ordersByStatus).map(([k, v]) => (
              <div key={k} style={{ flex: '1 1 90px', textAlign: 'center', background: 'var(--bg-primary)', borderRadius: 8, padding: 12 }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 700 }}>{v}</div>
                <StatusPill status={k} />
              </div>
            ))}
          </div>
        </div>

        <div className="admin-panel">
          <h6>Top selling books</h6>
          {s.topBooks.length === 0 ? <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No sales yet.</div> :
            s.topBooks.map(b => (
              <div className="bar-row" key={b.id}>
                <div style={{ width: 150, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={b.title}>{b.title}</div>
                <div className="bar-track"><div className="bar-fill" style={{ width: `${(b.unitsSold / maxUnits) * 100}%` }} /></div>
                <div style={{ width: 50, textAlign: 'right' }}>{b.unitsSold} sold</div>
              </div>
            ))}
        </div>

        <div className="admin-panel">
          <h6 style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>Needs restocking (≤ {s.lowStockLimit})</span>
            <Link to="/admin/books" style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>Manage stock</Link>
          </h6>
          {s.lowStock.length === 0 ? <div style={{ color: 'var(--accent-green)', fontSize: '0.85rem' }}>All books are well stocked.</div> :
            s.lowStock.map(b => (
              <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', padding: '5px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span>{b.title}</span>
                <span className={`admin-pill ${b.stock === 0 ? 'pill-red' : 'pill-gold'}`}>{b.stock === 0 ? 'Out of stock' : `${b.stock} left`}</span>
              </div>
            ))}
        </div>
      </div>

      <div className="admin-panel" style={{ marginTop: 20 }}>
        <h6 style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Recent orders</span>
          <Link to="/admin/orders" style={{ fontSize: '0.8rem', color: 'var(--accent-blue)' }}>View all</Link>
        </h6>
        <div className="admin-table-wrap" style={{ border: 'none' }}>
          <table className="admin-table">
            <thead><tr><th>#</th><th>Customer</th><th>Placed</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              {s.recentOrders.length === 0 && <tr><td colSpan={5} style={{ color: 'var(--text-secondary)' }}>No orders yet.</td></tr>}
              {s.recentOrders.map(o => (
                <tr key={o.id}><td>#{o.id}</td><td>{o.customerName}</td><td>{dateTime(o.createdAt)}</td><td>{money(o.totalAmount)}</td><td><StatusPill status={o.status} /></td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
