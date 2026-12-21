const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
})

export function formatPrice(value) {
  const number = Number(value)
  return Number.isFinite(number) ? priceFormatter.format(number) : '—'
}

export function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })
}

export function toDateInputValue(value) {
  if (!value) return ''
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10)
}

export function getStockStatus(product) {
  const quantity = Number(product?.stockQuantity) || 0
  if (!product?.productAvailable) return { key: 'unavailable', label: 'Unavailable', purchasable: false }
  if (quantity <= 0) return { key: 'out', label: 'Out of stock', purchasable: false }
  if (quantity <= 5) return { key: 'low', label: `Only ${quantity} left`, purchasable: true }
  return { key: 'in', label: 'In stock', purchasable: true }
}
