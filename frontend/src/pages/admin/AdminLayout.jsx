import React from 'react'
import { NavLink, Outlet } from 'react-router-dom'

const LINKS = [
  { to: '/admin', end: true, icon: 'bi-speedometer2', label: 'Dashboard' },
  { to: '/admin/books', icon: 'bi-book', label: 'Books & Stock' },
  { to: '/admin/orders', icon: 'bi-receipt', label: 'Orders' },
  { to: '/admin/categories', icon: 'bi-tags', label: 'Categories' },
  { to: '/admin/users', icon: 'bi-people', label: 'Users' },
  { to: '/admin/reviews', icon: 'bi-chat-square-text', label: 'Reviews' },
]

export default function AdminLayout() {
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        {LINKS.map(l => (
          <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => (isActive ? 'active' : '')}>
            <i className={`bi ${l.icon}`}></i>{l.label}
          </NavLink>
        ))}
      </aside>
      <main className="admin-main"><Outlet /></main>
    </div>
  )
}
