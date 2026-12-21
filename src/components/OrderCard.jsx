import { formatCurrency } from '../utils/formatCurrency'
import StatusTracker from './StatusTracker'

export default function OrderCard({ order, kitchen = false, onStatus, onReject }) {
  const elapsed = Math.max(0, Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000))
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
      <ul className="order-items">{order.items.map((item) => <li key={item.id}><span>{item.quantity} × {item.name}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></li>)}</ul>
      {order.note && <p className="order-note"><strong>Note for kitchen</strong>{order.note}</p>}
      {!kitchen && <StatusTracker status={order.status} />}
      {order.status === 'rejected' && <p className="rejection-reason">{order.reason || 'Please speak with a member of staff.'}</p>}
      {kitchen && <div className="order-actions">{action && <button className="button button-primary" onClick={() => onStatus(order.id, action[1])}>{action[0]}</button>}{order.status === 'new' && <button className="button button-danger-ghost" onClick={() => onReject(order.id)}>Reject</button>}<button className="button button-quiet" onClick={() => window.print()}>Print KOT</button></div>}
    </article>
  )
}
