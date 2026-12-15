import { formatCurrency } from '../utils/formatCurrency'

export default function BillTable({ items }) {
  return <div className="bill-table"><div className="bill-row bill-head"><span>Item</span><span>Qty</span><span>Total</span></div>{items.map((item) => <div className="bill-row" key={item.id}><span>{item.name}</span><span>{item.quantity}</span><strong>{formatCurrency(item.price * item.quantity)}</strong></div>)}</div>
}
