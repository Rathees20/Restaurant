import { useEffect, useState } from 'react'
import { api } from '../services/api'
import { formatCurrency } from '../utils/formatCurrency'

const blankItem = { name: '', category: '', categoryId: '', price: '', isVeg: true, available: true, image: '', description: '' }

export default function AdminMenuPage() {
  const [menu, setMenu] = useState([])
  const [createdCategories, setCreatedCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [error, setError] = useState('')
  useEffect(() => { api.getMenu().then(setMenu).catch((failure) => setError(failure.message)) }, [])
  const menuCategories = [...new Map([
    ...menu
      .map((item) => {
        const id = Number(item.categoryId)
        return Number.isInteger(id) && id > 0 ? [id, { id, name: item.category }] : null
      })
      .filter(Boolean),
    ...createdCategories.map((item) => [item.id, item]),
  ])]
    .map(([, item]) => item)
  const categories = ['All', ...new Set(menuCategories.map((item) => item.name).filter(Boolean))]
  const filtered = menu.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) && (category === 'All' || item.category === category))
  async function save(event) {
    event.preventDefault()
    const item = {
      ...editing,
      name: editing.name.trim(),
      categoryId: Number(editing.categoryId),
      price: Number(editing.price),
    }

    if (!item.name || !Number.isInteger(item.categoryId) || item.categoryId < 1 || !Number.isFinite(item.price) || item.price < 1) {
      setError('Enter a dish name, select a category, and enter a price of at least ₹1.')
      return
    }

    if (!item.id) {
      if (!item.image?.trim()) delete item.image
      if (!item.description?.trim()) delete item.description
    }

    try {
      const next = await api.saveMenuItem(item)
      setMenu(next)
      setEditing(null)
      setError('')
    } catch (failure) {
      setError(`The menu item couldn't be saved. ${failure.message}`)
    }
  }
  async function addCategory() {
    const name = window.prompt('New category name')?.trim()
    if (!name) return

    const sortOrderInput = window.prompt('Category sort order', '1')
    if (sortOrderInput === null) return
    const sortOrder = Number(sortOrderInput)
    if (!Number.isInteger(sortOrder) || sortOrder < 0) {
      setError('Enter a valid category sort order.')
      return
    }

    try {
      const result = await api.createCategory({ name, sortOrder })
      const category = result?.category || result
      const id = Number(category?.id)
      if (!Number.isInteger(id) || id < 1) {
        throw new Error('The category response did not include a valid ID.')
      }

      const created = { id, name: category.name || name, sortOrder: category.sortOrder ?? sortOrder }
      setCreatedCategories((previous) => [...previous.filter((item) => item.id !== id), created])
      setEditing({ ...blankItem, categoryId: id })
      setError('')
    } catch (failure) {
      setError(`The category couldn't be added. ${failure.message}`)
    }
  }
  async function remove(id) {
    if (!window.confirm('Delete this menu item?')) return
    try { setMenu(await api.deleteMenuItem(id)) } catch (failure) { setError(failure.message) }
  }
  return <section className="staff-page">
    <div className="staff-heading"><div><span className="eyebrow">RESTAURANT SETUP</span><h1>Menu management</h1><p>Keep your menu fresh and up to date.</p></div><button className="button button-outline" onClick={addCategory}>＋ Add category</button><button className="button button-primary" onClick={() => setEditing({ ...blankItem, categoryId: menuCategories[0]?.id ?? '' })}>＋ Add item</button></div>
    {error && <div className="error-banner" role="alert">{error}</div>}
    <div className="admin-toolbar"><label className="search-field"><span aria-hidden="true">⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a dish" aria-label="Search dishes" /></label><select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">{categories.map((value) => <option key={value}>{value}</option>)}</select></div>
    <div className="admin-menu-list">{filtered.map((item) => <article className="admin-menu-row" key={item.id}><span className={`food-mark ${item.isVeg ? 'veg' : 'nonveg'}`}><i /></span><div className="admin-menu-name"><strong>{item.name}</strong><span>{item.category} · {item.available ? 'Available' : 'Out of stock'}</span></div><strong>{formatCurrency(item.price)}</strong><button className="button button-quiet" onClick={() => setEditing({ ...item })}>Edit</button><button className="button button-danger-ghost" onClick={() => remove(item.id)}>Delete</button></article>)}</div>
    {editing && <div className="modal-backdrop"><form className="dialog-card item-form" onSubmit={save}><div className="dialog-title"><div><span className="eyebrow">MENU EDITOR</span><h2>{editing.id ? 'Edit dish' : 'Add a dish'}</h2></div><button type="button" className="icon-button" aria-label="Close" onClick={() => setEditing(null)}>×</button></div><label className="form-field">Dish name<input required value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} /></label><div className="form-grid"><label className="form-field">Category{menuCategories.length ? <select required value={editing.categoryId || ''} onChange={(event) => setEditing({ ...editing, categoryId: event.target.value })}><option value="" disabled>Select a category</option>{menuCategories.map((item) => <option key={item.id} value={item.id}>{item.name || `Category ${item.id}`}</option>)}</select> : <input required type="number" min="1" value={editing.categoryId} onChange={(event) => setEditing({ ...editing, categoryId: event.target.value })} placeholder="Existing category ID" />}</label><label className="form-field">Price (₹)<input type="number" min="1" required value={editing.price} onChange={(event) => setEditing({ ...editing, price: event.target.value })} /></label></div><label className="form-field">Description<input value={editing.description || ''} onChange={(event) => setEditing({ ...editing, description: event.target.value })} /></label><label className="form-field">Image URL<input type="url" value={editing.image || ''} onChange={(event) => setEditing({ ...editing, image: event.target.value })} placeholder="https://…" /></label><div className="form-grid"><label className="check-field"><input type="checkbox" checked={editing.isVeg} onChange={(event) => setEditing({ ...editing, isVeg: event.target.checked })} /> Vegetarian</label>{editing.id ? <label className="check-field"><input type="checkbox" checked={editing.available} onChange={(event) => setEditing({ ...editing, available: event.target.checked })} /> In stock</label> : <span className="inline-hint">New dishes are in stock by default.</span>}</div><div className="dialog-actions"><button type="button" className="button button-outline" onClick={() => setEditing(null)}>Cancel</button><button className="button button-primary">Save dish</button></div></form></div>}
  </section>
}
