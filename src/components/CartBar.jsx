import { Link } from 'react-router-dom'
import { formatCurrency } from '../utils/formatCurrency'

export default function CartBar({ count, subtotal, tableNumber }) {
  if (!count) return null
  return <div className="cart-bar"><div><strong>{count} {count === 1 ? 'item' : 'items'}</strong><span>{formatCurrency(subtotal)}</span></div><Link className="button button-light" to={tableNumber ? `/cart?table=${tableNumber}` : '/cart'}>View cart <span aria-hidden="true">→</span></Link></div>
}
