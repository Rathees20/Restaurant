import { useEffect, useMemo, useState } from 'react'
import OrderCard from '../components/OrderCard'
import { api } from '../services/api'
import { subscribeToUpdates } from '../services/socket'

const columns = [
  { title: 'New orders', statuses: ['new'] },
  { title: 'Preparing', statuses: ['accepted', 'preparing'] },
  { title: 'Ready to serve', statuses: ['ready'] },
]

export default function KitchenPage() {
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  const [connected, setConnected] = useState(navigator.onLine)
  const [rejecting, setRejecting] = useState(null)
  const [reason, setReason] = useState('')
  const [refresh, setRefresh] = useState(0)
  useEffect(() => {
    api.getOrders().then(setOrders).catch((failure) => setError(`Orders couldn't be loaded. ${failure.message}`))
    const unsubscribe = subscribeToUpdates((event) => {
      if (event.type.startsWith('order:')) api.getOrders().then(setOrders).catch((failure) => setError(failure.message))
    })
    const online = () => setConnected(true)
    const offline = () => setConnected(false)
    window.addEventListener('online', online)
    window.addEventListener('offline', offline)
    const timer = window.setInterval(() => setRefresh((value) => value + 1), 30000)
    return () => {
      unsubscribe()
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
      window.clearInterval(timer)
    }
  }, [])
  const visible = useMemo(() => [...orders].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)), [orders, refresh])

  async function changeStatus(id, status) {
    try {
      await api.updateOrder(id, { status })
      setOrders(await api.getOrders())
    } catch (failure) {
      setError(`Order status couldn't be updated. ${failure.message}`)
    }
  }
  async function rejectOrder() {
    if (!rejecting || !reason.trim()) return
    try {
      await api.updateOrder(rejecting, { status: 'rejected', reason: reason.trim() })
      setOrders(await api.getOrders())
      setRejecting(null)
      setReason('')
    } catch (failure) {
      setError(`The order couldn't be rejected. ${failure.message}`)
    }
  }

  return <section className="staff-page">
    <div className="staff-heading"><div><span className="eyebrow">LIVE SERVICE</span><h1>Kitchen board</h1><p>Keep every table moving, one great dish at a time.</p></div><span className={`connection-pill ${connected ? 'online' : 'offline'}`}><i />{connected ? 'Connected' : 'Offline — reconnecting'}</span></div>
    {!connected && <div className="error-banner">You’re offline. Updates will resume when the connection returns.</div>}
    {error && <div className="error-banner" role="alert">{error}</div>}
    <div className="kitchen-columns">{columns.map((column) => {
      const list = visible.filter((order) => column.statuses.includes(order.status))
      return <section className="kitchen-column" key={column.title}><header><h2>{column.title}</h2><span className="count-badge">{list.length}</span></header>{list.length ? list.map((order) => <OrderCard key={order.id} order={order} kitchen onStatus={changeStatus} onReject={(id) => { setRejecting(id); setReason('') }} />) : <div className="column-empty">Nothing here right now</div>}</section>
    })}</div>
    {rejecting && <div className="modal-backdrop" role="presentation"><form className="dialog-card" onSubmit={(event) => { event.preventDefault(); rejectOrder() }}><span className="eyebrow">REJECT ORDER</span><h2>Let the customer know</h2><label className="form-field">Reason<textarea required autoFocus value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. One of the items is unavailable" /></label><div className="dialog-actions"><button type="button" className="button button-outline" onClick={() => setRejecting(null)}>Cancel</button><button className="button button-danger" disabled={!reason.trim()}>Reject order</button></div></form></div>}
  </section>
}
