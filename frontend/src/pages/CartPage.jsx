import React, { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { getCoverColor } from '../components/BookCard'
import api from '../services/api'

export default function CartPage() {
  const { user, token } = useAuth()
  const { cartItems, updateQuantity, removeItem, fetchCart } = useCart()
  const navigate = useNavigate()

  const [savedAddresses, setSavedAddresses] = useState([])
  const [useSaved, setUseSaved] = useState(false)
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponError, setCouponError] = useState('')
  const [cartError, setCartError] = useState('')

  const changeQty = async (itemId, qty) => {
    try { setCartError(''); await updateQuantity(itemId, qty) }
    catch (e) { setCartError(e.response?.data?.error || 'Could not update quantity') }
  }
  const [address, setAddress] = useState({
    firstName: '', lastName: '', address: '', email: '', city: '', pin: '', phone: '', state: '', country: 'India'
  })

  useEffect(() => {
    fetchCart()
    api.get('/addresses', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setSavedAddresses(r.data)).catch(() => {})
  }, [token])

  const subtotal = cartItems.reduce((s, i) => s + i.book.price * i.quantity, 0)
  const tax = Math.round(subtotal * 0.12)
  const couponDiscount = couponApplied ? Math.round(subtotal * 0.10) : 0
  const total = subtotal + tax - couponDiscount

  const handleApplyCoupon = () => {
    if (coupon.toUpperCase() === 'SAVE10') {
      setCouponApplied(true); setCouponError('')
    } else {
      setCouponError('Invalid coupon code')
    }
  }

  const handleUseSaved = (addr) => {
    setSelectedAddress(addr)
    setAddress({
      firstName: addr.firstName || '', lastName: addr.lastName || '',
      address: addr.address || '', email: addr.email || '',
      city: addr.city || '', pin: addr.pin || '',
      phone: addr.phone || '', state: addr.state || '', country: addr.country || 'India'
    })
  }

  const handlePayNow = () => {
    if (cartItems.length === 0) return
    const required = ['firstName', 'lastName', 'address', 'city', 'pin', 'email', 'phone']
    for (const f of required) {
      if (!address[f]) { alert(`Please fill in: ${f}`); return }
    }
    navigate('/payment', {
      state: {
        address, couponCode: couponApplied ? coupon : '', subtotal, tax,
        discount: couponDiscount, total, cartItems
      }
    })
  }

  if (cartItems.length === 0) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 'calc(100vh - 120px)', gap: 16 }}>
      <i className="bi bi-cart-x" style={{ fontSize: '4rem', color: 'var(--text-muted)' }}></i>
      <h4 style={{ color: 'var(--text-secondary)' }}>Your cart is empty</h4>
      <Link to="/" className="btn-primary-custom" style={{ textDecoration: 'none' }}>Browse Books</Link>
    </div>
  )

  return (
    <div className="page-wrap">
      <div className="breadcrumb-custom">
        <Link to="/">Home</Link> / Shopping Cart
      </div>
      <h4 style={{ marginBottom: 20, color: 'var(--text-primary)' }}>Shopping Cart</h4>
      {cartError && <div className="alert-custom mb-3">{cartError}</div>}

      <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
        {/* Left: items + address */}
        <div style={{ flex: 1, minWidth: 300 }}>
          {/* Cart items */}
          {cartItems.map(item => {
            const [bg, fg] = getCoverColor(item.book.id)
            return (
              <div key={item.id} className="cart-item">
                <div style={{ width: 80, height: 110, borderRadius: 6, background: bg, color: fg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: '0.7rem', textAlign: 'center', padding: 6, fontWeight: 700 }}>
                  {item.book.title}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>{item.book.title}</div>
                  <div style={{ color: 'var(--accent-blue)', fontSize: '0.85rem', marginBottom: 4 }}>by {item.book.author}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: 6 }}>{item.book.description?.slice(0, 80)}...</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: 8 }}>{item.book.format} · <span className="category-tag">{item.book.category?.name}</span></div>
                  <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: 10 }}>₹{item.book.price}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="qty-control">
                      <button className="qty-btn" onClick={() => changeQty(item.id, item.quantity - 1)}>−</button>
                      <span style={{ color: 'var(--text-primary)', minWidth: 20, textAlign: 'center' }}>{item.quantity}</span>
                      <button className="qty-btn" onClick={() => changeQty(item.id, item.quantity + 1)}>+</button>
                    </div>
                    <button onClick={() => removeItem(item.id)} style={{ background: 'none', border: 'none', color: 'var(--accent-red)', cursor: 'pointer', fontSize: '0.85rem' }}>
                      <i className="bi bi-trash me-1"></i>Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          })}

          {/* Address form */}
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: 20, marginTop: 16 }}>
            <h6 style={{ color: 'var(--text-primary)', marginBottom: 16 }}>Address</h6>

            {savedAddresses.length > 0 && (
              <div className="mb-3">
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  <input type="checkbox" checked={useSaved} onChange={e => setUseSaved(e.target.checked)} />
                  Use Saved Address
                </label>
                {useSaved && (
                  <div className="mt-2" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {savedAddresses.map(a => (
                      <label key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.85rem', background: 'var(--bg-secondary)', padding: '8px 12px', borderRadius: 6, border: `1px solid ${selectedAddress?.id === a.id ? 'var(--accent-blue)' : 'var(--border-color)'}` }}>
                        <input type="radio" name="savedAddr" checked={selectedAddress?.id === a.id} onChange={() => handleUseSaved(a)} />
                        {a.firstName} {a.lastName}, {a.address}, {a.city} - {a.pin}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                ['firstName', 'First Name', 'First Name'],
                ['lastName', 'Last Name', 'Last Name'],
              ].map(([k, l, p]) => (
                <div key={k}>
                  <label className="form-label">{l}</label>
                  <input className="form-input" placeholder={p} value={address[k]} onChange={e => setAddress({ ...address, [k]: e.target.value })} />
                </div>
              ))}
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form-label">Address</label>
                <input className="form-input" placeholder="Address Line 1" value={address.address} onChange={e => setAddress({ ...address, address: e.target.value })} />
              </div>
              <div>
                <label className="form-label">e-mail</label>
                <input className="form-input" type="email" placeholder="email" value={address.email} onChange={e => setAddress({ ...address, email: e.target.value })} />
              </div>
              <div>
                <label className="form-label">City</label>
                <input className="form-input" placeholder="City" value={address.city} onChange={e => setAddress({ ...address, city: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Pin</label>
                <input className="form-input" placeholder="000000" value={address.pin} onChange={e => setAddress({ ...address, pin: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input className="form-input" placeholder="+91 12345 67890" value={address.phone} onChange={e => setAddress({ ...address, phone: e.target.value })} />
              </div>
              <div>
                <label className="form-label">State</label>
                <input className="form-input" placeholder="State" value={address.state} onChange={e => setAddress({ ...address, state: e.target.value })} />
              </div>
              <div>
                <label className="form-label">Country</label>
                <input className="form-input" placeholder="India" value={address.country} onChange={e => setAddress({ ...address, country: e.target.value })} />
              </div>
            </div>

            <div className="mt-3">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                <input type="checkbox" onChange={e => {
                  if (e.target.checked && address.firstName) {
                    api.post('/addresses', { ...address, isDefault: false }, { headers: { Authorization: `Bearer ${token}` } })
                      .then(r => setSavedAddresses([...savedAddresses, r.data])).catch(() => {})
                  }
                }} />
                Save this address for future orders
              </label>
            </div>
          </div>
        </div>

        {/* Right: Grand Total */}
        <div style={{ width: 320, flexShrink: 0 }}>
          <div className="summary-card">
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-blue), #6f42c1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <i className="bi bi-book-fill" style={{ fontSize: '2rem', color: 'white' }}></i>
              </div>
            </div>
            <h6 style={{ textAlign: 'center', marginBottom: 16 }}>Grand Total</h6>
            <div className="summary-row">
              <span>Price ({cartItems.length} items)</span>
              <span>₹{subtotal}</span>
            </div>
            <div className="summary-row">
              <span>Tax (12%)</span>
              <span>₹{tax}</span>
            </div>
            <div className="summary-row">
              <span>Delivery Charges</span>
              <span style={{ color: 'var(--accent-green)' }}>Free</span>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
              <input className="form-input" style={{ flex: 1, fontSize: '0.8rem', padding: '6px 10px' }}
                placeholder="Apply Coupon (SAVE10)" value={coupon}
                onChange={e => { setCoupon(e.target.value); setCouponApplied(false); setCouponError('') }} />
              <button className="btn-primary-custom" style={{ padding: '6px 12px', fontSize: '0.8rem' }} onClick={handleApplyCoupon}>Apply</button>
            </div>
            {couponError && <div className="alert-custom" style={{ fontSize: '0.75rem', marginBottom: 8 }}>{couponError}</div>}
            {couponApplied && (
              <div className="alert-success-custom" style={{ fontSize: '0.75rem', marginBottom: 8 }}>
                Coupon SAVE10 applied! -₹{couponDiscount}
              </div>
            )}

            {couponApplied && (
              <div className="summary-row" style={{ color: 'var(--accent-green)' }}>
                <span>Discount</span>
                <span>-₹{couponDiscount}</span>
              </div>
            )}

            <div className="summary-row total">
              <span>Total Amount</span>
              <span>₹{total}</span>
            </div>

            <button className="btn-primary-custom w-100 mt-3" onClick={handlePayNow}>
              Pay Now <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
