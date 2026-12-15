export function calculateBill(items = [], discount = 0, discountType = 'amount', taxRate = 0.05) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const discountValue = discountType === 'percent' ? subtotal * (Number(discount) / 100) : Number(discount)
  const safeDiscount = Math.min(subtotal, Math.max(0, discountValue || 0))
  const tax = Math.round((subtotal - safeDiscount) * taxRate)
  return { subtotal, discount: safeDiscount, tax, total: subtotal - safeDiscount + tax }
}
