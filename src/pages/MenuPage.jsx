import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CategoryBar from '../components/CategoryBar'
import CartBar from '../components/CartBar'
import MenuItemCard from '../components/MenuItemCard'
import { useCart } from '../context/CartContext'
import { api } from '../services/api'
import { subscribeToUpdates } from '../services/socket'

export default function MenuPage() {
  const [params] = useSearchParams()
  const table = Number(params.get('table'))
  const { items: cartItems, add, setQuantity, count, subtotal } = useCart()
  const [menu, setMenu] = useState([])
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!Number.isInteger(table) || table < 1) return
    sessionStorage.setItem('restaurant-table', String(table))
    api.getMenu().then(setMenu).catch((reason) => setError(`We couldn't load the menu. ${reason.message}`))
    return subscribeToUpdates((event) => {
      if (event.type === 'menu:updated') setMenu(event.data)
    })
  }, [table])

  const categories = useMemo(() => ['All', ...new Set(menu.map((item) => item.category))], [menu])
  const visible = menu.filter((item) =>
    (category === 'All' || item.category === category) &&
    item.name.toLowerCase().includes(search.toLowerCase()) &&
    (filter === 'all' || (filter === 'veg' ? item.isVeg : !item.isVeg)),
  )

  if (!Number.isInteger(table) || table < 1) return <section className="message-card"><span className="message-icon">⌁</span><h1>Scan your table QR code</h1><p>We need your table number to start an order. Scan the QR code on your table or ask a team member for help.</p></section>

  return (
    <div className="customer-page">
      <section className="welcome-panel"><div><span className="eyebrow">WELCOME TO</span><h1>Table & Thyme</h1><p>Fresh, familiar flavours — made for sharing.</p></div><span className="table-pill">Your table <strong>{table}</strong></span></section>
      <section className="menu-toolbar"><div><span className="eyebrow">THE MENU</span><h2>Find your favourite</h2></div><Link className="text-link" to="/orders">Track orders <span aria-hidden="true">→</span></Link></section>
      <div className="menu-controls"><label className="search-field"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search the menu" aria-label="Search menu items" /></label><div className="diet-filters" aria-label="Dietary filters">{[['all', 'Everything'], ['veg', 'Veg'], ['nonveg', 'Non-veg']].map(([value, label]) => <button key={value} onClick={() => setFilter(value)} className={filter === value ? 'filter-chip active' : 'filter-chip'}>{label}</button>)}</div></div>
      <CategoryBar categories={categories} active={category} onChange={setCategory} />
      {error && <div className="error-banner" role="alert">{error}</div>}
      {!menu.length && !error ? <div className="loading-grid">{[1, 2, 3].map((item) => <div className="skeleton-card" key={item} />)}</div> : visible.length
        ? <div className="menu-grid">{visible.map((item) => <MenuItemCard key={item.id} item={item} quantity={cartItems.find((cartItem) => cartItem.id === item.id)?.quantity || 0} onAdd={add} onQuantity={setQuantity} />)}</div>
        : <div className="empty-state"><h3>No dishes found</h3><p>Try a different search or category.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All'); setFilter('all') }}>Clear filters</button></div>}
      <CartBar count={count} subtotal={subtotal} />
    </div>
  )
}
