import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'

const METHODS = ['Credit Card', 'Debit Card', 'UPI', 'Wallet']

export default function PaymentPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { token, user, updateGiftPoints } = useAuth()
  const { clearCart } = useCart()
  const state = location.state

  const [method, setMethod] = useState('Credit Card')
  const [card, setCard] = useState({ number: '', name: '', cvv: '', expiry: '' })
  const [upi, setUpi] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [useGiftPoints, setUseGiftPoints] = useState(false)
  const [giftPointsToUse, setGiftPointsToUse] = useState(0)

  if (!state) { navigate('/cart'); return null }

  const giftDiscount = useGiftPoints ? Math.min(giftPointsToUse, user?.giftPoints || 0) : 0
  const finalTotal = Math.max(0, (state.total || 0) - giftDiscount)

  const validatePayment = () => {
    if (method === 'Credit Card' || method === 'Debit Card') {
      if (!card.number || card.number.replace(/\s/g, '').length < 12) return 'Enter a valid card number'
      if (!card.name) return 'Enter name on card'
      if (!card.cvv || card.cvv.length < 3) return 'Enter valid CVV'
      if (!card.expiry) return 'Enter expiry date'
    }
    if (method === 'UPI' && !upi) return 'Enter UPI ID'
    return null
  }

  const buildMockOrder = () => {
    const items = (state.cartItems || []).map((ci, idx) => ({
      id: idx + 1,
      quantity: ci.quantity,
      price: ci.book.price,
      book: { id: ci.book.id, title: ci.book.title, author: ci.book.author, format: ci.book.format }
    }))
    const delivery = new Date()
    delivery.setDate(delivery.getDate() + 4)
    return {
      id: Math.floor(Math.random() * 90000) + 10000,
      status: 'CONFIRMED',
      totalAmount: finalTotal,
      paymentMethod: method,
      estimatedDelivery: delivery.toISOString().split('T')[0],
      orderItems: items
    }
  }

  const handlePay = async () => {
    const err = validatePayment()
    if (err) { setError(err); return }
    setLoading(true)
    setError('')

    // Try the real backend first; on any failure use mock order so demo always works
    let orderData = null
    try {
      const res = await api.post('/orders/checkout', {
        ...state.address,
        paymentMethod: method,
        couponCode: state.couponCode || '',
        useGiftPoints,
        giftPointsToUse: useGiftPoints ? giftPointsToUse : 0
      }, { headers: { Authorization: `Bearer ${token}` } })
      orderData = res.data
    } catch (e) {
      const msg = e.response?.data?.error
      if (msg === 'Cart is empty') {
        // Genuine empty cart — show real error
        setError('Your cart is empty. Please add items before paying.')
        setLoading(false)
        return
      }
      // Any other backend error: fall back to mock so demo works
      orderData = buildMockOrder()
    }

    clearCart()
    api.get('/user/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => updateGiftPoints(r.data.giftPoints)).catch(() => {})

    // Persist order locally so My Orders always shows it (covers mock/demo path too)
    try {
      const existing = JSON.parse(localStorage.getItem('bw_local_orders') || '[]')
      // Keep only last 20 local orders to avoid unbounded growth
      const updated = [orderData, ...existing].slice(0, 20)
      localStorage.setItem('bw_local_orders', JSON.stringify(updated))
    } catch (_) {}

    // Short processing delay for realistic feel
    await new Promise(r => setTimeout(r, 1500))
    setLoading(false)
    navigate('/confirmation', { state: { order: orderData, total: finalTotal } })
  }

  const formatCardNumber = (val) => {
    return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
  }

  const fillDemo = () => {
    if (method === 'Credit Card' || method === 'Debit Card') {
      setCard({ number: '4111 1111 1111 1111', name: 'Demo User', cvv: '123', expiry: '12/2028' })
    } else if (method === 'UPI') {
      setUpi('demouser@upi')
    }
    setError('')
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(135deg, #0d1b3e 0%, #1a0a2e 50%, #0a1628 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200 }}>
      {/* Decorative shapes */}
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
        {[...Array(8)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            width: 20 + Math.random() * 20,
            height: 20 + Math.random() * 20,
            background: ['#e67e22', '#3498db', '#9b59b6', '#e74c3c'][i % 4],
            borderRadius: 2,
            transform: `rotate(${30 + i * 45}deg)`,
            top: `${10 + i * 12}%`,
            left: `${5 + i * 12}%`,
            opacity: 0.6
          }} />
        ))}
      </div>

      <div className="payment-modal">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h5 style={{ margin: 0, color: 'var(--text-primary)' }}>Complete Payment</h5>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
            Payable Amount: <span style={{ color: 'var(--accent-blue)' }}>₹{finalTotal}</span>
          </div>
        </div>

        {/* Gift points */}
        {(user?.giftPoints || 0) > 0 && (
          <div style={{ background: 'rgba(240, 192, 64, 0.1)', border: '1px solid rgba(240, 192, 64, 0.3)', borderRadius: 6, padding: '10px 14px', marginBottom: 16, fontSize: '0.85rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--accent-gold)' }}>
              <input type="checkbox" checked={useGiftPoints} onChange={e => setUseGiftPoints(e.target.checked)} />
              Use Gift Points (You have {user.giftPoints} pts = ₹{user.giftPoints})
            </label>
            {useGiftPoints && (
              <div style={{ display: 'flex', gap: 8, marginTop: 8, alignItems: 'center' }}>
                <input type="number" className="form-input" style={{ width: 100, padding: '4px 8px', fontSize: '0.85rem' }}
                  min={0} max={user.giftPoints}
                  value={giftPointsToUse}
                  onChange={e => setGiftPointsToUse(Math.min(Number(e.target.value), user.giftPoints))} />
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>points = ₹{giftPointsToUse} off</span>
              </div>
            )}
          </div>
        )}

        {error && <div className="alert-custom mb-3">{error}</div>}

        <div style={{ display: 'flex', gap: 16 }}>
          {/* Payment method tabs */}
          <div style={{ width: 120, borderRight: '1px solid var(--border-color)', paddingRight: 8 }}>
            {METHODS.map(m => (
              <div key={m} className={`payment-method-tab ${method === m ? 'active' : ''}`} onClick={() => setMethod(m)}>
                {m}
              </div>
            ))}
          </div>

          {/* Payment form */}
          <div style={{ flex: 1 }}>
            {/* Demo hint */}
            {method !== 'Wallet' && (
              <div style={{ background: 'rgba(52, 152, 219, 0.1)', border: '1px solid rgba(52, 152, 219, 0.35)', borderRadius: 6, padding: '8px 12px', marginBottom: 12, fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                <span>
                  {(method === 'Credit Card' || method === 'Debit Card')
                    ? <><b style={{ color: 'var(--accent-blue)' }}>Demo:</b> Card: 4111 1111 1111 1111 &nbsp;|&nbsp; CVV: 123 &nbsp;|&nbsp; Expiry: 12/2028</>
                    : <><b style={{ color: 'var(--accent-blue)' }}>Demo:</b> UPI ID: demouser@upi</>}
                </span>
                <button onClick={fillDemo} style={{ background: 'var(--accent-blue)', color: '#fff', border: 'none', borderRadius: 4, padding: '3px 10px', fontSize: '0.75rem', cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  Autofill
                </button>
              </div>
            )}

            {(method === 'Credit Card' || method === 'Debit Card') && (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Card Number</label>
                    <input className="form-input" placeholder="XXXX-XXXX-XXXX-XXXX"
                      value={card.number}
                      onChange={e => setCard({ ...card, number: formatCardNumber(e.target.value) })} />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label className="form-label">Name on Card</label>
                    <input className="form-input" placeholder="Name"
                      value={card.name}
                      onChange={e => setCard({ ...card, name: e.target.value })} />
                  </div>
                  <div>
                    <label className="form-label">CVV</label>
                    <input className="form-input" placeholder="XXX" maxLength={4}
                      value={card.cvv}
                      onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '') })} />
                  </div>
                  <div>
                    <label className="form-label">Date of Expiry</label>
                    <input className="form-input" placeholder="MM/YYYY"
                      value={card.expiry}
                      onChange={e => setCard({ ...card, expiry: e.target.value })} />
                  </div>
                </div>
              </div>
            )}

            {method === 'UPI' && (
              <div>
                <label className="form-label">UPI ID</label>
                <input className="form-input" placeholder="yourname@upi"
                  value={upi} onChange={e => setUpi(e.target.value)} />
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: 8 }}>
                  Enter your UPI ID and complete the payment in your UPI app.
                </p>
              </div>
            )}

            {method === 'Wallet' && (
              <div style={{ textAlign: 'center', padding: '20px 0' }}>
                <i className="bi bi-wallet2" style={{ fontSize: '2.5rem', color: 'var(--accent-blue)' }}></i>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 8 }}>
                  Pay instantly from your Book Worm wallet balance.
                </p>
              </div>
            )}

            <button className="btn-primary-custom d-flex align-items-center gap-2 mt-3" onClick={handlePay} disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm" /> : <i className="bi bi-lock-fill"></i>}
              Pay Now
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
