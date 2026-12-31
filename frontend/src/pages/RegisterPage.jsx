import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import api from '../services/api'

export default function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const { fetchCart } = useCart()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) { setError('Passwords do not match'); return }
    if (form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      const res = await api.post('/auth/register', { username: form.username, email: form.email, password: form.password })
      login({ id: res.data.userId, username: res.data.username, email: res.data.email, giftPoints: res.data.giftPoints, role: res.data.role }, res.data.token)
      await fetchCart()
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 60px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-primary)' }}>
      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 12, padding: 40, width: 420, maxWidth: '95vw' }}>
        <div className="text-center mb-4">
          <i className="bi bi-book-fill" style={{ color: 'var(--accent-blue)', fontSize: '2rem' }}></i>
          <h4 className="mt-2" style={{ color: 'var(--text-primary)' }}>Create Account</h4>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Join Book Worm today</p>
        </div>

        {error && <div className="alert-custom mb-3">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" value={form.username}
              onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Your name" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Email address</label>
            <input type="email" className="form-input" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required />
          </div>
          <div className="mb-3">
            <label className="form-label">Password</label>
            <input type="password" className="form-input" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min. 6 characters" required />
          </div>
          <div className="mb-4">
            <label className="form-label">Confirm Password</label>
            <input type="password" className="form-input" value={form.confirm}
              onChange={e => setForm({ ...form, confirm: e.target.value })} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn-primary-custom w-100" disabled={loading}>
            {loading ? <span className="spinner-border spinner-border-sm me-2" /> : null}
            Create Account
          </button>
        </form>

        <p className="text-center mt-3" style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--accent-blue)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
