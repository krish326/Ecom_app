import { Link } from 'react-router-dom'
import ProductImage from '../components/ProductImage'
import QuantityStepper from '../components/QuantityStepper'
import { EmptyState } from '../components/StatusViews'
import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/format'

function TemporaryCartNotice() {
  return (
    <div className="alert alert-info d-flex gap-2 mb-0" role="note">
      <i className="bi bi-info-circle" aria-hidden="true" />
      <span className="text-pretty">
        This is a temporary cart kept only in this browser tab. It isn&apos;t saved to your account and will be
        cleared if you refresh, sign in, or sign out. Checkout isn&apos;t available yet.
      </span>
    </div>
  )
}

export default function CartPage() {
  const { items, count, subtotal, updateQuantity, removeItem, clear, isPersistent, isLoading, error, refresh } = useCart()

  if (isLoading) {
    return (
      <div className="d-flex flex-column gap-4">
        <h1 className="display-title mb-0">Your cart</h1>
        <div className="alert alert-info mb-0" role="status">Loading your cart…</div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="d-flex flex-column gap-4">
        <h1 className="display-title mb-0">Your cart</h1>
        {!isPersistent && <TemporaryCartNotice />}
        {error ? (
          <div className="alert alert-danger mb-0" role="alert">
            Could not load your saved cart.{' '}
            <button type="button" className="btn btn-link p-0 align-baseline" onClick={() => refresh().catch(() => {})}>
              Try again
            </button>
          </div>
        ) : (
          <EmptyState
            icon="bi-bag"
            title="Your cart is empty"
            action={
              <Link to="/" className="btn btn-primary btn-sm">
                Browse products
              </Link>
            }
          >
            Add something from the shop to see it here.
          </EmptyState>
        )}
      </div>
    )
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-2">
        <h1 className="display-title mb-0">Your cart</h1>
        <button type="button" className="btn btn-link btn-sm text-body-secondary p-0" onClick={() => clear().catch(() => {})}>
          Clear cart
        </button>
      </div>
      {error && <div className="alert alert-danger mb-0" role="alert">Could not sync your cart. Please try again.</div>}
      {!isPersistent && <TemporaryCartNotice />}

      <div className="cart-layout">
        <ul className="cart-list" aria-label="Cart items">
          {items.map((item) => (
            <li key={item.productId} className="cart-item">
              <ProductImage product={{ id: item.productId, name: item.name }} size="thumb" />
              <div className="d-flex flex-column gap-1 flex-grow-1 min-w-0">
                <Link to={`/products/${item.productId}`} className="cart-item-name text-truncate">
                  {item.name}
                </Link>
                <span className="small text-body-secondary">
                  {formatPrice(item.price)} each
                  {item.brand ? ` · ${item.brand}` : ''}
                </span>
                <div className="d-flex flex-wrap align-items-center gap-3 mt-2">
                  <QuantityStepper
                    value={item.quantity}
                    max={item.stockQuantity}
                    label={`Quantity of ${item.name}`}
                    onChange={(next) => updateQuantity(item.productId, next).catch(() => {})}
                  />
                  <button
                    type="button"
                    className="btn btn-link btn-sm text-danger p-0"
                    onClick={() => removeItem(item.productId).catch(() => {})}
                  >
                    <i className="bi bi-trash3 me-1" aria-hidden="true" />
                    Remove
                  </button>
                </div>
                {item.quantity >= item.stockQuantity && (
                  <span className="small text-body-secondary">Maximum available stock reached.</span>
                )}
              </div>
              <span className="cart-line-total">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
        </ul>

        <aside className="cart-summary" aria-label="Order summary">
          <h2 className="h6 text-uppercase summary-heading mb-0">Summary</h2>
          <div className="d-flex justify-content-between">
            <span className="text-body-secondary">Items</span>
            <span>{count}</span>
          </div>
          <div className="d-flex justify-content-between align-items-baseline summary-total">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <p className="small text-body-secondary mb-0">Taxes and shipping are not calculated.</p>
          <button type="button" className="btn btn-primary w-100" disabled title="Checkout is not available yet">
            Checkout unavailable
          </button>
          <Link to="/" className="btn btn-outline-secondary w-100">
            Continue shopping
          </Link>
        </aside>
      </div>
    </div>
  )
}
