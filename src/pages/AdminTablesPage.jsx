import { useEffect, useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { api } from '../services/api'

export default function AdminTablesPage() {
  const [tables, setTables] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { api.getTables().then(setTables).catch((failure) => setError(failure.message)) }, [])
  async function update(next) {
    try {
      setTables(next)
      await api.saveTables(next)
    } catch (failure) {
      setError(`Tables couldn't be updated. ${failure.message}`)
      setTables(await api.getTables())
    }
  }
  return <section className="staff-page">
    <div className="staff-heading"><div><span className="eyebrow">RESTAURANT SETUP</span><h1>Tables & QR codes</h1><p>Print one QR code for each table to start mobile ordering.</p></div><button className="button button-outline" onClick={() => window.print()}>Print QR sheet</button></div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    <div className="table-admin-grid">{tables.map((table) => { const url = `${window.location.origin}/menu?table=${table.number}`; return <article className="qr-card" key={table.number}><div className="qr-card-title"><div><span className="eyebrow">TABLE</span><h2>{table.number}</h2></div><button className={table.active ? 'toggle-switch on' : 'toggle-switch'} role="switch" aria-checked={table.active} aria-label={`Table ${table.number} active`} onClick={() => update(tables.map((item) => item.number === table.number ? { ...item, active: !item.active } : item))}><i /></button></div><QRCodeSVG value={url} size={132} level="M" includeMargin /><p>Scan to order at table {table.number}</p><a href={url} target="_blank" rel="noreferrer">Open menu ↗</a></article> })}</div>
    <button className="button button-outline add-table" onClick={() => update([...tables, { number: Math.max(0, ...tables.map((table) => table.number)) + 1, active: false }])}>＋ Add table</button>
  </section>
}
