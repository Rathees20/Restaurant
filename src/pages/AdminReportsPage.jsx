import { useEffect, useMemo, useState } from 'react'
import { api } from '../services/api'
import { formatCurrency } from '../utils/formatCurrency'

export default function AdminReportsPage() {
  const [bills, setBills] = useState([])
  const [error, setError] = useState('')
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7))
  useEffect(() => { api.getBills().then(setBills).catch((failure) => setError(failure.message)) }, [])
  const filtered = useMemo(() => bills.filter((bill) => bill.date?.startsWith(month)), [bills, month])
  const sales = filtered.reduce((sum, bill) => sum + bill.total, 0)
  const payments = filtered.reduce((result, bill) => ({ ...result, [bill.paymentMethod]: (result[bill.paymentMethod] || 0) + bill.total }), {})
  const bestName = Object.entries(filtered.flatMap((bill) => bill.items).reduce((result, item) => {
    result[item.name] = (result[item.name] || 0) + item.quantity
    return result
  }, {})).sort((a, b) => b[1] - a[1])[0]
  function exportCsv() {
    const rows = [['Bill number', 'Date', 'Table', 'Payment', 'Total'], ...filtered.map((bill) => [bill.id, new Date(bill.date).toLocaleDateString('en-IN'), bill.tableNumber, bill.paymentMethod, bill.total])]
    const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `restaurant-report-${month}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }
  return <section className="staff-page">
    <div className="staff-heading"><div><span className="eyebrow">YOUR BUSINESS AT A GLANCE</span><h1>Sales reports</h1><p>Track performance and understand what guests love.</p></div><button className="button button-primary" onClick={exportCsv} disabled={!filtered.length}>Export CSV ↓</button></div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    <label className="date-filter">Reporting month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>
    <div className="report-stats"><article className="stat-card"><span className="eyebrow">TOTAL SALES</span><strong>{formatCurrency(sales)}</strong><small>{filtered.length} bills in this period</small></article><article className="stat-card"><span className="eyebrow">TOP SELLING ITEM</span><strong className="stat-text">{bestName?.[0] || '—'}</strong><small>{bestName ? `${bestName[1]} portions sold` : 'No sales in this period'}</small></article></div>
    <div className="report-panel"><span className="eyebrow">PAYMENT METHODS</span><h2>How guests paid</h2>{Object.keys(payments).length ? Object.entries(payments).map(([method, total]) => <div className="payment-row" key={method}><span>{method}</span><div className="payment-track"><i style={{ width: `${sales ? total / sales * 100 : 0}%` }} /></div><strong>{formatCurrency(total)}</strong></div>) : <p className="muted-copy">Completed bills will appear here.</p>}</div>
    <div className="report-panel"><span className="eyebrow">RECENT BILLS</span><h2>Closed bills</h2>{filtered.length ? filtered.map((bill) => <div className="bill-history-row" key={bill.id}><span>{bill.id}<small>Table {bill.tableNumber} · {new Date(bill.date).toLocaleDateString('en-IN')}</small></span><strong>{formatCurrency(bill.total)}</strong></div>) : <p className="muted-copy">No bills for this month yet.</p>}</div>
  </section>
}
