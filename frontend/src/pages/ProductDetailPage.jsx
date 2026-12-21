import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getErrorMessage, getStatus } from '../api/errors'
import ProductImage from '../components/ProductImage'
import QuantityStepper from '../components/QuantityStepper'
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews'
import StockBadge from '../components/StockBadge'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useProduct, useProducts } from '../hooks/useProducts'
import { formatDate, formatPrice, getStockStatus } from '../utils/format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const { addItem, getQuantity, isLoading: isCartLoading } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  // GET /product/{id} needs a token; signed-out visitors see the public
  // summary from GET /products instead.
  const detail = useProduct(id)
  const list = useProducts()
  const fromList = list.data?.find((p) => String(p.id) === String(id))
  const product = isAuthenticated ? detail.data : fromList
  const loading = isAuthenticated ? detail.isLoading : list.isLoading
  const error = isAuthenticated ? detail.error : list.error

  const backLink = (
    <Link to="/" className="back-link">
      <i className="bi bi-arrow-left" aria-hidden="true" /> Back to shop
    </Link>
  )

  if (loading && !product) return <LoadingState label="Loading product…" />

  if (error && getStatus(error) !== 404) {
    return (
      <div className="d-flex flex-column gap-3">
        {backLink}
        <ErrorState
          message={getErrorMessage(error, { action: 'load this product', isAuthenticated })}
          onRetry={() => (isAuthenticated ? detail.mutate() : list.mutate())}
        />
      </div>
    )
  }

  if (!product) {
    return (
      <EmptyState icon="bi-question-circle" title="Product not found" action={backLink}>
        It may have been removed from the catalogue.
      </EmptyState>
    )
  }

  const status = getStockStatus(product)
  const inCart = getQuantity(product.id)
  const remaining = Math.max(0, (Number(product.stockQuantity) || 0) - inCart)

  const handleAdd = async () => {
    await addItem(product, quantity)
    setQuantity(1)
    setAdded(true)
  }

  return (
    <div className="d-flex flex-column gap-4">
      {backLink}
      <article className="detail-layout">
        <ProductImage product={product} size="detail" />
        <div className="d-flex flex-column gap-4">
          <div className="d-flex flex-column gap-2">
            <div className="d-flex flex-wrap align-items-center gap-2">
              <span className="product-brand">{product.brand || 'Unbranded'}</span>
              {product.category && <span className="product-category">{product.category}</span>}
            </div>
            <h1 className="display-title detail-title text-balance mb-0">{product.name}</h1>
            <p className="detail-price mb-0">{formatPrice(product.price)}</p>
            <StockBadge product={product} />
          </div>

          {product.description && <p className="text-body-secondary text-pretty mb-0">{product.description}</p>}

          <dl className="spec-list">
            <div>
              <dt>Stock</dt>
              <dd>{Number(product.stockQuantity) || 0} units</dd>
            </div>
            {product.releaseDate && (
              <div>
                <dt>Released</dt>
                <dd>{formatDate(product.releaseDate)}</dd>
              </div>
            )}
            <div>
              <dt>Product ID</dt>
              <dd>#{product.id}</dd>
            </div>
          </dl>

          {status.purchasable ? (
            <div className="d-flex flex-column gap-2">
              <div className="d-flex flex-wrap align-items-center gap-3">
                <QuantityStepper
                  value={Math.min(quantity, Math.max(1, remaining))}
                  max={remaining}
                  onChange={setQuantity}
                  disabled={remaining === 0 || isCartLoading}
                />
                <button type="button" className="btn btn-primary" onClick={handleAdd} disabled={remaining === 0 || isCartLoading}>
                  <i className="bi bi-bag-plus me-2" aria-hidden="true" />
                  Add to cart
                </button>
              </div>
              <p className="small text-body-secondary mb-0" aria-live="polite">
                {remaining === 0
                  ? `All available stock (${inCart}) is already in your cart.`
                  : added
                    ? (
                        <>
                          Added. <Link to="/cart">View cart</Link> ({inCart} in cart)
                        </>
                      )
                    : inCart > 0
                      ? `${inCart} already in your cart.`
                      : ''}
              </p>
            </div>
          ) : (
            <p className="text-body-secondary mb-0">This product can&apos;t be added to the cart right now.</p>
          )}

          {!isAuthenticated && (
            <p className="small text-body-secondary mb-0">
              <Link to="/login" state={{ from: { pathname: `/products/${product.id}` } }}>
                Sign in
              </Link>{' '}
              to see the product photo and latest details.
            </p>
          )}
        </div>
      </article>
    </div>
  )
}
