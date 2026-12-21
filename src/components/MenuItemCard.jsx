import { formatCurrency } from '../utils/formatCurrency'

export default function MenuItemCard({ item, quantity, onAdd, onQuantity }) {
  return (
    <article className={`menu-card ${!item.available ? 'unavailable' : ''}`}>
      <div className="menu-image-wrap">
        <div className="menu-image-placeholder" aria-hidden="true">Image unavailable</div>
        {item.image && <img className="menu-image" src={item.image} alt="" loading="lazy" onError={(event) => { event.currentTarget.hidden = true }} />}
        <span className={`food-mark ${item.isVeg ? 'veg' : 'nonveg'}`} aria-label={item.isVeg ? 'Vegetarian' : 'Non-vegetarian'}><i /></span>
        {!item.available && <span className="sold-out">Sold out</span>}
      </div>
      <div className="menu-card-body">
        <div className="menu-card-heading"><h3>{item.name}</h3><span>{formatCurrency(item.price)}</span></div>
        <p>{item.description || `${item.category} favourite, made fresh to order.`}</p>
        <div className="menu-card-bottom">
          <span className="menu-category">{item.category}</span>
          {item.available && (quantity > 0
            ? <div className="quantity-control"><button aria-label={`Remove one ${item.name}`} onClick={() => onQuantity(item.id, quantity - 1)}>−</button><span>{quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => onQuantity(item.id, quantity + 1)}>+</button></div>
            : <button className="button button-small button-outline" onClick={() => onAdd(item)}>Add <span aria-hidden="true">+</span></button>)}
        </div>
      </div>
    </article>
  )
}
