import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import { calculateBill } from '../utils/calculateBill'
import { formatCurrency } from '../utils/formatCurrency'

export default function CartPage() {
  const cart = useCart()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const bill = calculateBill(cart.items)

  async function placeOrder() {
    if (!cart.tableNumber || !cart.items.length) return
    if (!window.confirm(`Place this order for table ${cart.tableNumber} totaling ${formatCurrency(bill.total)}?`)) return
    setBusy(true)
    setError('')
    try {
      const order = await api.placeOrder({ tableNumber: cart.tableNumber, items: cart.items, note: cart.note })
      cart.clear()
      navigate(`/orders?table=${cart.tableNumber}`, { state: { confirmation: order.id } })
    } catch (reason) {
      setError(`Your order couldn't be sent. Please try again. ${reason.message}`)
    } finally {
      setBusy(false)
    }
  }

  return <section className="customer-page narrow-page">
    <div className="page-heading"><Link className="back-link" to={cart.tableNumber ? `/menu?table=${cart.tableNumber}` : '/menu'}>← Back to menu</Link><span className="eyebrow">YOUR ORDER</span><h1>Review your cart</h1><p>Table {cart.tableNumber || '—'} · Check everything before sending it to the kitchen.</p></div>
    {!cart.items.length ? <div className="empty-state"><span className="message-icon">◌</span><h2>Your cart is empty</h2><p>There are plenty of delicious things waiting on the menu.</p><Link className="button button-primary" to={cart.tableNumber ? `/menu?table=${cart.tableNumber}` : '/menu'}>Browse the menu</Link></div> : <>
      <div className="cart-list">{cart.items.map((item) => <article className="cart-line" key={item.id}><div className="cart-line-details"><span className={`food-mark ${item.isVeg ? 'veg' : 'nonveg'}`}><i /></span><div><h3>{item.name}</h3><span>{formatCurrency(item.price)} each</span></div></div><div className="cart-line-actions"><div className="quantity-control"><button aria-label={`Remove one ${item.name}`} onClick={() => cart.setQuantity(item.id, item.quantity - 1)}>−</button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => cart.setQuantity(item.id, item.quantity + 1)}>+</button></div><strong>{formatCurrency(item.price * item.quantity)}</strong></div></article>)}</div>
      <label className="note-field"><span>Anything we should tell the kitchen?</span><textarea rows="3" maxLength="240" value={cart.note} onChange={(event) => cart.setNote(event.target.value)} placeholder="e.g. Less spicy, please" /></label>
      <div className="bill-summary"><div><span>Subtotal</span><strong>{formatCurrency(bill.subtotal)}</strong></div><div><span>GST <small>(5%)</small></span><strong>{formatCurrency(bill.tax)}</strong></div><div className="bill-total"><span>Total</span><strong>{formatCurrency(bill.total)}</strong></div></div>
      {error && <div className="error-banner" role="alert">{error}</div>}
      <button className="button button-primary button-wide" disabled={busy || !cart.tableNumber} onClick={placeOrder}>{busy ? 'Sending order…' : 'Place order'} <span aria-hidden="true">→</span></button>
      {!cart.tableNumber && <p className="inline-hint">Open the menu from your table QR code before placing an order.</p>}
    </>}
  </section>
}
