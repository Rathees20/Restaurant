import { useEffect, useState } from 'react'
import { formatCurrency } from '../utils/formatCurrency'
import StatusTracker from './StatusTracker'

export default function OrderCard({ order, kitchen = false, onStatus, onReject }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    if (order.status !== 'preparing') return undefined
    const timer = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(timer)
  }, [order.status])
  const elapsed = Math.max(0, Math.floor((now - new Date(order.createdAt).getTime()) / 60000))
  const preparationStartedAt = order.preparingAt ?? order.preparing_at ?? order.statusUpdatedAt ?? order.status_updated_at
    ?? order.updatedAt ?? order.updated_at ?? order.createdAt
  const preparationStarted = new Date(preparationStartedAt).getTime()
  const preparingMinutes = Number.isFinite(preparationStarted)
    ? Math.max(0, Math.floor((now - preparationStarted) / 60000))
    : null
  const action = order.status === 'new'
    ? ['Accept order', 'accepted']
    : order.status === 'accepted'
      ? ['Start preparing', 'preparing']
      : order.status === 'preparing'
        ? ['Mark ready', 'ready']
        : order.status === 'ready'
          ? ['Mark served', 'served']
          : null
  return (
    <article className={`order-card ${kitchen && elapsed >= 15 ? 'order-overdue' : ''}`}>
      <div className="order-card-top"><div><span className="eyebrow">{kitchen ? `TABLE ${order.tableNumber}` : `TABLE ${order.tableNumber} · ${order.id}`}</span><h3>{order.id}</h3></div><span className={`status-badge ${order.status}`}>{order.status === 'new' ? 'New order' : order.status}</span></div>
      {kitchen && <p className="order-wait">Placed {elapsed === 0 ? 'just now' : `${elapsed} min ago`}</p>}
      {!kitchen && order.status === 'preparing' && <p className="order-wait">Preparing for {preparingMinutes === null ? 'a little while' : `${preparingMinutes} min`}</p>}
      <ul className="order-items">{order.items.map((item) => <li key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></li>)}</ul>
      {order.note && <p className="order-note"><strong>Note for kitchen</strong>{order.note}</p>}
      {!kitchen && <StatusTracker status={order.status} />}
      {order.status === 'rejected' && <p className="rejection-reason">{order.reason || 'Please speak with a member of staff.'}</p>}
      {kitchen && <div className="order-actions">{action && <button className="button button-primary" onClick={() => onStatus(order.id, action[1])}>{action[0]}</button>}{order.status === 'new' && <button className="button button-danger-ghost" onClick={() => onReject(order.id)}>Reject</button>}<button className="button button-quiet" onClick={() => window.print()}>Print KOT</button></div>}
    </article>
  )
}
