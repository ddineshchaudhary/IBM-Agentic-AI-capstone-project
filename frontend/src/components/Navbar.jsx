import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  const handleLogout = () => {
    setMenuOpen(false)
    logout()
    navigate('/')
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <nav className="navbar-bookworm d-flex align-items-center justify-content-between" style={{ position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="d-flex align-items-center gap-3">
        <Link to="/" className="navbar-brand-text d-flex align-items-center gap-2">
          <i className="bi bi-book-fill" style={{ color: '#388bfd', fontSize: '1.3rem' }}></i>
          Book Worm
        </Link>
        {user && (
          <>
            <Link to="/orders" className="nav-link-custom">My Orders</Link>
            <Link to="/wishlist" className="nav-link-custom">My Wishlist</Link>
            <Link to="/authors" className="nav-link-custom">My Writers</Link>
          </>
        )}
        {!user && (
          <Link to="/authors" className="nav-link-custom">Browse Authors</Link>
        )}
      </div>

      <div className="d-flex align-items-center gap-3">
        {user && (
          <span style={{ color: '#f0c040', fontSize: '0.8rem' }}>
            <i className="bi bi-gift-fill me-1"></i>{user.giftPoints || 0} pts
          </span>
        )}
        <Link to="/cart" className="nav-link-custom position-relative" style={{ fontSize: '1.2rem' }}>
          <i className="bi bi-cart3"></i>
          {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
        </Link>
        {user ? (
          <div ref={menuRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setMenuOpen(o => !o)}
              style={{ background: 'none', border: '1px solid #30363d', color: '#e6edf3', borderRadius: '50%', width: 32, height: 32, padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <i className="bi bi-person-fill"></i>
            </button>
            {menuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: 'calc(100% + 8px)',
                background: '#21262d', border: '1px solid #30363d',
                borderRadius: 8, minWidth: 200, zIndex: 999,
                boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
              }}>
                <div style={{ padding: '10px 16px', color: '#8b949e', fontSize: '0.8rem', borderBottom: '1px solid #30363d' }}>
                  <i className="bi bi-person-circle me-2"></i>{user.email}
                </div>
                <div style={{ padding: '6px 0' }}>
                  <button
                    onClick={handleLogout}
                    style={{
                      width: '100%', background: 'none', border: 'none',
                      color: '#e6edf3', padding: '8px 16px', textAlign: 'left',
                      cursor: 'pointer', fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: 8
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = '#2d333b'}
                    onMouseLeave={e => e.currentTarget.style.background = 'none'}
                  >
                    <i className="bi bi-box-arrow-right" style={{ color: '#f85149' }}></i>
                    Logout
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="d-flex gap-2">
            <Link to="/login" className="btn btn-sm btn-primary-custom">Login</Link>
            <Link to="/register" className="btn btn-sm btn-secondary-custom">Register</Link>
          </div>
        )}
      </div>
    </nav>
  )
}
