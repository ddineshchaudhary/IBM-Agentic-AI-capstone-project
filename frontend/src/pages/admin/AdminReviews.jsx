import React, { useEffect, useState, useCallback } from 'react'
import api from '../../services/api'
import { StarDisplay } from '../../components/StarRating'
import Pager from './Pager.jsx'
import { dateTime, useToast, Loading, errMsg } from './adminUtils.jsx'

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 15
  const { toastNode, notify } = useToast()

  const load = useCallback(async () => {
    try { setReviews((await api.get('/admin/reviews')).data) }
    catch (e) { notify(errMsg(e, 'Could not load reviews'), true) }
    finally { setLoading(false) }
  }, [notify])
  useEffect(() => { load() }, [load])

  const pageRows = reviews.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

  const remove = async (r) => {
    if (!window.confirm('Delete this review?')) return
    try { await api.delete(`/admin/reviews/${r.id}`); setReviews(reviews.filter(x => x.id !== r.id)); notify('Review deleted') }
    catch (e) { notify(errMsg(e), true) }
  }

  if (loading) return <Loading />
  return (
    <div>
      <div className="admin-title"><h4>Reviews <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>({reviews.length})</span></h4></div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Book</th><th>User</th><th>Rating</th><th>Comment</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {reviews.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: 24, color: 'var(--text-secondary)' }}>No reviews yet.</td></tr>}
            {pageRows.map(r => (
              <tr key={r.id}>
                <td>{r.bookTitle}</td><td>{r.username}</td><td><StarDisplay rating={r.rating} size="0.85rem" /></td>
                <td style={{ maxWidth: 360 }}>{r.comment}</td><td style={{ whiteSpace: 'nowrap' }}>{dateTime(r.createdAt)}</td>
                <td><button className="admin-btn danger" onClick={() => remove(r)}><i className="bi bi-trash"></i></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} total={reviews.length} pageSize={PAGE_SIZE} onChange={setPage} />
      {toastNode}
    </div>
  )
}
