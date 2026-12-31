import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { getCoverColor } from '../components/BookCard'
import api from '../services/api'

// Most recent purchase first, oldest last
const sortNewestFirst = (list) =>
  [...list].sort((a, b) => {
    const diff = (new Date(b.createdAt || 0).getTime() || 0) - (new Date(a.createdAt || 0).getTime() || 0)
    return diff !== 0 ? diff : (b.id || 0) - (a.id || 0)
  })

export default function OrdersPage() {
  const { token } = useAuth()
  const { fetchCart } = useCart()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)
  const [buyingAgain, setBuyingAgain] = useState(null)
  const [message, setMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('')

  useEffect(() => {
    // Orders always come from the server, so each account only ever sees its own
    try { localStorage.removeItem('bw_local_orders') } catch { /* ignore */ }
    api.get('/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setOrders(sortNewestFirst(r.data || [])))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false))
  }, [token])

  const canCancel = (order) => {
    if (!['CONFIRMED', 'PENDING'].includes(order.status)) return false
    const created = new Date(order.createdAt)
    const now = new Date()
    return (now - created) < 24 * 60 * 60 * 1000
  }

  const handleCancel = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return
    setCancelling(orderId)
    try {
      const res = await api.put(`/orders/${orderId}/cancel`, {}, { headers: { Authorization: `Bearer ${token}` } })
      setOrders(orders.map(o => o.id === orderId ? res.data : o))
      setMessage('Order cancelled successfully.')
    } catch (e) {
      setMessage(e.response?.data?.error || 'Cancellation failed.')
    } finally {
      setCancelling(null)
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const handleBuyAgain = async (order) => {
    setBuyingAgain(order.id)
    try {
      await api.post(`/orders/${order.id}/buy-again`, {}, { headers: { Authorization: `Bearer ${token}` } })
      await fetchCart()
      setMessage('Items added to cart!')
      setTimeout(() => { setMessage(''); navigate('/cart') }, 1000)
    } catch {
      // Backend order may not exist (demo/mock order) — add items directly via cart API
      try {
        const items = order.orderItems || []
        for (const item of items) {
          if (item.book?.id) {
            await api.post('/cart/add', { bookId: item.book.id, quantity: item.quantity || 1 }, { headers: { Authorization: `Bearer ${token}` } })
          }
        }
        await fetchCart()
        setMessage('Items added to cart!')
        setTimeout(() => { setMessage(''); navigate('/cart') }, 1000)
      } catch {
        setMessage('Failed to add items to cart.')
      }
    } finally {
      setBuyingAgain(null)
    }
  }

  const statusClass = (s) => `status-${s.toLowerCase()}`
  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

  const visibleOrders = statusFilter ? orders.filter(o => o.status === statusFilter) : orders

  if (loading) return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>

  return (
    <div className="page-wrap" style={{ maxWidth: 960 }}>
      <div className="breadcrumb-custom"><Link to="/">Home</Link> / My Orders</div>
      <div className="page-head"><div><h3>My Orders</h3><p>{orders.length} {orders.length === 1 ? 'order' : 'orders'} placed</p></div></div>

      {orders.length > 0 && (
        <div className="chip-row">
          {['', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].map(st => (
            <button key={st || 'all'} className={`chip ${statusFilter === st ? 'active' : ''}`} onClick={() => setStatusFilter(st)}>
              {st ? st.charAt(0) + st.slice(1).toLowerCase() : 'All'} ({st ? orders.filter(o => o.status === st).length : orders.length})
            </button>
          ))}
        </div>
      )}

      {message && (
        <div className={message.includes('cancel') || message.includes('Failed') ? 'alert-custom mb-3' : 'alert-success-custom mb-3'}>
          {message}
        </div>
      )}

      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60 }}>
          <i className="bi bi-bag-x" style={{ fontSize: '4rem', color: 'var(--text-muted)' }}></i>
          <p style={{ color: 'var(--text-secondary)', marginTop: 16 }}>No orders yet.</p>
          <Link to="/" className="btn-primary-custom">Browse Books</Link>
        </div>
      ) : (
        visibleOrders.length === 0 ? <p style={{ color: 'var(--text-secondary)' }}>No {statusFilter.toLowerCase()} orders.</p> :
        visibleOrders.map(order => (
          <div key={order.id} className="order-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Order #{order.id}</span>
                <span className={`order-status ms-2 ${statusClass(order.status)}`}>{order.status}</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Placed on {formatDate(order.createdAt)}</div>
                <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>₹{order.totalAmount}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
              {(order.orderItems || []).map(item => {
                const [bg, fg] = getCoverColor(item.book?.id)
                return (
                  <div key={item.id} style={{ display: 'flex', gap: 10, cursor: 'pointer' }} onClick={() => navigate(`/book/${item.book?.id}`)}>
                    <div style={{ width: 50, height: 70, borderRadius: 4, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.6rem', fontWeight: 700, textAlign: 'center', padding: 3 }}>
                      {item.book?.title}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{item.book?.title}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{item.book?.author}</div>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Qty: {item.quantity}</div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>₹{item.price}</div>
                    </div>
                  </div>
                )
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              {order.estimatedDelivery && order.status !== 'CANCELLED' && (
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                  <i className="bi bi-truck me-1"></i>
                  {order.status === 'DELIVERED' ? 'Delivered on' : 'Est. Delivery:'} {new Date(order.estimatedDelivery).toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              )}
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                <button className="btn-primary-custom" style={{ padding: '6px 14px', fontSize: '0.85rem' }}
                  onClick={() => handleBuyAgain(order)} disabled={buyingAgain === order.id}>
                  {buyingAgain === order.id
                    ? <span className="spinner-border spinner-border-sm" />
                    : <><i className="bi bi-arrow-repeat me-1"></i>Buy Again</>
                  }
                </button>
                {canCancel(order) && (
                  <button className="btn-secondary-custom" style={{ padding: '6px 14px', fontSize: '0.85rem', borderColor: 'var(--accent-red)', color: 'var(--accent-red)' }}
                    onClick={() => handleCancel(order.id)} disabled={cancelling === order.id}>
                    {cancelling === order.id
                      ? <span className="spinner-border spinner-border-sm" />
                      : 'Cancel Order'
                    }
                  </button>
                )}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
