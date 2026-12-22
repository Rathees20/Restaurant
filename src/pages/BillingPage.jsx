import { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import { calculateBill } from '../utils/calculateBill'
import { formatCurrency } from '../utils/formatCurrency'
import BillTable from '../components/BillTable'
import { subscribeToUpdates } from '../services/socket'

export default function BillingPage() {
  const [orders, setOrders] = useState([])
  const [selected, setSelected] = useState(null)
  const [discount, setDiscount] = useState('')
  const [discountType, setDiscountType] = useState('amount')
  const [paymentMethod, setPaymentMethod] = useState('Cash')
  const [error, setError] = useState('')
  async function load() {
    setOrders(await api.getOrders())
  }
  useEffect(() => {
    load().catch((failure) => setError(`Billing data couldn't be loaded. ${failure.message}`))
    return subscribeToUpdates((event) => {
      if (event.type.startsWith('order:') || event.type === 'bill:paid') load().catch((failure) => setError(failure.message))
    })
  }, [])
  const openTables = useMemo(() => [...new Set(orders
    .map((order) => Number(order.tableNumber))
    .filter((tableNumber) => Number.isInteger(tableNumber) && tableNumber > 0))]
    .sort((left, right) => left - right)
    .map((number) => ({ number })), [orders])
  const selectedOrders = orders.filter((order) => order.tableNumber === selected)
  const mergedItems = Object.values(selectedOrders.flatMap((order) => order.items).reduce((result, item) => {
    const existing = result[item.id]
    result[item.id] = existing ? { ...existing, quantity: existing.quantity + item.quantity } : { ...item }
    return result
  }, {}))
  const totals = calculateBill(mergedItems, discount, discountType)
  const inProgress = selectedOrders.some((order) => !['served', 'completed', 'complete', 'rejected'].includes(order.status))

  async function closeBill() {
    if (!selected || !mergedItems.length || !window.confirm(`Charge ${formatCurrency(totals.total)} and close table ${selected}?`)) return
    try {
      await api.payBill({ tableNumber: selected, items: mergedItems, ...totals, paymentMethod })
      await load()
      setSelected(null)
      setDiscount('')
    } catch (failure) {
      setError(`The bill couldn't be closed. ${failure.message}`)
    }
  }

  return <section className="staff-page">
    <div className="staff-heading"><div><span className="eyebrow">FRONT OF HOUSE</span><h1>Billing counter</h1><p>{openTables.length} {openTables.length === 1 ? 'table' : 'tables'} with an open bill</p></div></div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    <div className="billing-layout"><aside className="table-selector"><h2>Open tables</h2>{openTables.length ? openTables.map((table) => <button key={table.number} className={selected === table.number ? 'table-select selected' : 'table-select'} onClick={() => setSelected(table.number)}><span>Table {table.number}</span><small>{orders.filter((order) => order.tableNumber === table.number).length} orders</small><span aria-hidden="true">→</span></button>) : <p className="muted-copy">No open bills yet.</p>}</aside>
      <section className="bill-panel">{selected ? <><div className="bill-panel-heading"><div><span className="eyebrow">RUNNING BILL</span><h2>Table {selected}</h2></div><span className={inProgress ? 'status-badge preparing' : 'status-badge served'}>{inProgress ? 'Orders in progress' : 'Ready to close'}</span></div><BillTable items={mergedItems} /><div className="bill-options"><label className="form-field">Discount<input type="number" min="0" value={discount} onChange={(event) => setDiscount(event.target.value)} placeholder="0" /></label><label className="form-field">Type<select value={discountType} onChange={(event) => setDiscountType(event.target.value)}><option value="amount">Amount (₹)</option><option value="percent">Percentage (%)</option></select></label><label className="form-field">Payment<select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)}><option>Cash</option><option>UPI</option><option>Card</option></select></label></div><div className="bill-summary"><div><span>Subtotal</span><strong>{formatCurrency(totals.subtotal)}</strong></div><div><span>GST</span><strong>{formatCurrency(totals.tax)}</strong></div><div><span>Discount</span><strong>− {formatCurrency(totals.discount)}</strong></div><div className="bill-total"><span>Grand total</span><strong>{formatCurrency(totals.total)}</strong></div></div><div className="bill-actions"><button className="button button-outline" onClick={() => window.print()}>Print invoice</button><button className="button button-primary" disabled={inProgress || !mergedItems.length} onClick={closeBill}>Take payment & close</button></div>{inProgress && <p className="inline-hint">You can close the bill when all orders are served or rejected.</p>}</> : <div className="empty-state"><span className="message-icon">₹</span><h2>Select a table</h2><p>Choose an open table to see its combined bill.</p></div>}</section>
    </div>
  </section>
}
