import React, { useState, useCallback, useRef } from 'react'

export const money = (n) => '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })
export const dateTime = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-'
export const errMsg = (e, fallback = 'Something went wrong') => e?.response?.data?.error || fallback

export const ORDER_STATUSES = ['CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED']
export const LOW_STOCK = 10

export function StatusPill({ status }) {
  const cls = { CONFIRMED: 'pill-blue', SHIPPED: 'pill-gold', DELIVERED: 'pill-green', CANCELLED: 'pill-red' }[status] || 'pill-gray'
  return <span className={`admin-pill ${cls}`}>{status}</span>
}

export function StockPill({ stock }) {
  if (stock <= 0) return <span className="admin-pill pill-red">Out of stock</span>
  if (stock <= LOW_STOCK) return <span className="admin-pill pill-gold">Low · {stock}</span>
  return <span className="admin-pill pill-green">{stock}</span>
}

/** Small toast helper:  const { toast, notify } = useToast()  →  notify('Saved')  /  notify('Oops', true) */
export function useToast() {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)
  const notify = useCallback((text, isError = false) => {
    setToast({ text, isError })
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 3000)
  }, [])
  const node = toast ? <div className={`admin-toast ${toast.isError ? 'err' : 'ok'}`}>{toast.text}</div> : null
  return { toastNode: node, notify }
}

export function Loading() {
  return <div className="spinner-container"><div className="spinner-border" style={{ color: 'var(--accent-blue)' }} /></div>
}
