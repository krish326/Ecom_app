import { getStockStatus } from '../utils/format'

export default function StockBadge({ product }) {
  const status = getStockStatus(product)
  return (
    <span className={`stock-badge stock-${status.key}`}>
      <span className="stock-dot" aria-hidden="true" />
      {status.label}
    </span>
  )
}
