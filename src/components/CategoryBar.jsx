export default function CategoryBar({ categories, active, onChange }) {
  return <div className="category-bar" role="tablist" aria-label="Menu categories">{categories.map((category) => <button key={category} role="tab" aria-selected={active === category} className={active === category ? 'category-pill selected' : 'category-pill'} onClick={() => onChange(category)}>{category}</button>)}</div>
}
