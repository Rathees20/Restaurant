import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import OrderCard from '../components/OrderCard'
import { api } from '../services/api'
import { subscribeToUpdates } from '../services/socket'

export default function OrdersPage() {
  const [params] = useSearchParams()
  const location = useLocation()
  const table = Number(params.get('table')) || Number(sessionStorage.getItem('restaurant-table')) || 0
  const [orders, setOrders] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    if (!table) return
    api.getOrders(table).then(setOrders).catch((reason) => setError(`Orders couldn't be loaded. ${reason.message}`))
    return subscribeToUpdates((event) => {
      if (event.type.startsWith('order:')) api.getOrders(table).then(setOrders).catch((reason) => setError(reason.message))
    })
  }, [table])

  return <section className="customer-page narrow-page">
    <div className="page-heading"><Link className="back-link" to={`/menu?table=${table || 5}`}>← Add more items</Link><span className="eyebrow">YOUR TABLE · {table || '—'}</span><h1>Order updates</h1><p>We’ll keep this page up to date as your food is prepared.</p></div>
    {location.state?.confirmation && <div className="success-banner" role="status">Order {location.state.confirmation} sent to the kitchen. Thanks!</div>}
    {error && <div className="error-banner" role="alert">{error}</div>}
    {!table ? <div className="empty-state"><h2>Table not found</h2><p>Scan your table QR code to view its orders.</p></div> : orders.length ? <div className="order-list">{orders.map((order) => <OrderCard key={order.id} order={order} />)}</div> : <div className="empty-state"><span className="message-icon">✳</span><h2>No orders just yet</h2><p>Your orders from this table will show here.</p><Link className="button button-primary" to={`/menu?table=${table}`}>Explore the menu</Link></div>}
  </section>
}
