import React, { useState } from 'react'

export function StarDisplay({ rating, size = '1rem' }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5
  return (
    <span>
      {[...Array(5)].map((_, i) => (
        <i key={i}
          className={i < full ? 'bi bi-star-fill star' : (i === full && half ? 'bi bi-star-half star' : 'bi bi-star star-empty')}
          style={{ fontSize: size }}
        />
      ))}
    </span>
  )
}

export function StarInput({ value, onChange }) {
  const [hover, setHover] = useState(0)
  return (
    <span>
      {[1, 2, 3, 4, 5].map(n => (
        <i key={n}
          className={n <= (hover || value) ? 'bi bi-star-fill star' : 'bi bi-star star-empty'}
          style={{ fontSize: '1.4rem', cursor: 'pointer', marginRight: 2 }}
          onMouseEnter={() => setHover(n)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(n)}
        />
      ))}
    </span>
  )
}
