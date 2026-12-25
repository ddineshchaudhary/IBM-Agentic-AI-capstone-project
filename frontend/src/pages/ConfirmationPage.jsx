import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getCoverColor } from '../components/BookCard'

export default function ConfirmationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const state = location.state

  if (!state?.order) { navigate('/'); return null }

  const { order, total } = state
  const items = order.orderItems || []

  const deliveryDate = () => {
    const d = new Date(order.estimatedDelivery || Date.now())
    return d.toLocaleDateString('en-IN', { weekday: 'short', month: 'short', day: 'numeric' })
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(135deg, #0d1b3e 0%, #1a0a2e 50%, #0a1628 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, overflowY: 'auto', padding: 20 }}>
      {/* Decorative shapes */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 20 + (i * 5),
            height: 20 + (i * 5),
            background: ['#e67e22', '#3498db', '#9b59b6', '#e74c3c'][i % 4],
            borderRadius: 2,
            transform: `rotate(${30 + i * 45}deg)`,
            top: `${5 + i * 12}%`,
            left: `${3 + i * 13}%`,
            opacity: 0.5
          }} />
        ))}
      </div>

      <div className="confirmation-modal">
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--accent-green)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
          <i className="bi bi-check-lg" style={{ fontSize: '2rem', color: 'white' }}></i>
        </div>

        <h5 style={{ color: 'var(--text-primary)', marginBottom: 4 }}>
          Your purchase of the
        </h5>
        <h5 style={{ color: 'var(--text-primary)', marginBottom: 24 }}>
          following reads is successful
        </h5>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          {items.slice(0, 4).map(item => {
            const [bg, fg] = getCoverColor(item.book?.id)
            return (
              <div key={item.id} style={{ display: 'flex', gap: 10, background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 12, width: 200, textAlign: 'left' }}>
                <div style={{ width: 50, height: 70, borderRadius: 4, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.6rem', fontWeight: 700, textAlign: 'center', padding: 4 }}>
                  {item.book?.title}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)', marginBottom: 2 }}>{item.book?.title}</div>
                  <div style={{ color: 'var(--accent-blue)', fontSize: '0.75rem', marginBottom: 4 }}>by {item.book?.author}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.75rem', marginBottom: 2 }}>{item.book?.format}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.9rem' }}>₹{item.price}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Delivery by {deliveryDate()}</div>
                </div>
              </div>
            )
          })}
        </div>

        <div style={{ background: 'rgba(56, 139, 253, 0.1)', border: '1px solid rgba(56, 139, 253, 0.3)', borderRadius: 6, padding: '10px 16px', marginBottom: 20, fontSize: '0.85rem' }}>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>
            <i className="bi bi-receipt me-2"></i>Order #{order.id}
          </div>
          <div style={{ color: 'var(--accent-blue)', fontWeight: 600 }}>Total Paid: ₹{total || order.totalAmount}</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>via {order.paymentMethod}</div>
        </div>

        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn-primary-custom d-flex align-items-center gap-2" onClick={() => navigate('/')}>
            Continue your Shopping <i className="bi bi-arrow-right"></i>
          </button>
          <button className="btn-secondary-custom" onClick={() => navigate('/orders')}>
            View Orders
          </button>
        </div>
      </div>
    </div>
  )
}
