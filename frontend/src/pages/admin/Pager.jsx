import React from 'react'

/** Page buttons for admin tables. Hidden when everything fits on one page. */
export default function Pager({ page, total, pageSize, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  if (pages <= 1) return null
  const nums = []
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) nums.push(p)
    else if (nums[nums.length - 1] !== '…') nums.push('…')
  }
  return (
    <div className="pager">
      <button disabled={page === 1} onClick={() => onChange(page - 1)}><i className="bi bi-chevron-left"></i></button>
      {nums.map((p, i) => p === '…'
        ? <span key={'e' + i} style={{ color: 'var(--text-muted)' }}>…</span>
        : <button key={p} className={p === page ? 'active' : ''} onClick={() => onChange(p)}>{p}</button>)}
      <button disabled={page === pages} onClick={() => onChange(page + 1)}><i className="bi bi-chevron-right"></i></button>
      <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginLeft: 8 }}>{total} total</span>
    </div>
  )
}
