import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { formatPrice, getStockStatus } from '../utils/format'
import ProductImage from './ProductImage'
import StockBadge from './StockBadge'

export default function ProductCard({ product }) {
  const { addItem, getQuantity, isLoading } = useCart()
  const status = getStockStatus(product)
  const inCart = getQuantity(product.id)
  const atLimit = inCart >= (Number(product.stockQuantity) || 0)

  return (
    <article className="product-card">
      <ProductImage product={product} />
      <div className="product-card-body">
        <div className="d-flex align-items-center justify-content-between gap-2">
          <span className="product-brand">{product.brand || 'Unbranded'}</span>
          {product.category && <span className="product-category">{product.category}</span>}
        </div>
        <h3 className="product-name">
          <Link to={`/products/${product.id}`} className="stretched-link">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto d-flex align-items-end justify-content-between gap-2">
          <div className="d-flex flex-column gap-1">
            <span className="product-price">{formatPrice(product.price)}</span>
            <StockBadge product={product} />
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm card-action"
            onClick={() => addItem(product, 1)}
            disabled={!status.purchasable || atLimit || isLoading}
            aria-label={`Add ${product.name} to cart`}
          >
            <i className="bi bi-bag-plus" aria-hidden="true" />
            <span className="d-none d-sm-inline">{inCart ? `In cart (${inCart})` : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  )
}
