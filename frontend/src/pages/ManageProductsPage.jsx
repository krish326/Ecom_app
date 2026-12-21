import { useMemo, useState } from 'react'
import { useSWRConfig } from 'swr'
import { getErrorMessage } from '../api/errors'
import { createProduct, deleteProduct, updateProduct } from '../api/productApi'
import { getCurrentImageFile, invalidateProductImage } from '../api/productImages'
import ProductForm from '../components/ProductForm'
import ProductImage from '../components/ProductImage'
import { EmptyState, ErrorState, FlashMessage, LoadingState } from '../components/StatusViews'
import StockBadge from '../components/StockBadge'
import { useAuth } from '../context/AuthContext'
import { PRODUCTS_KEY, productImageKey, productKey, useProducts } from '../hooks/useProducts'
import { formatPrice } from '../utils/format'

const SELLER_ONLY =
  'The server rejected this. Only seller or owner accounts can create products, and only the product’s seller or an owner can change or delete it.'

export default function ManageProductsPage() {
  const { isAuthenticated } = useAuth()
  const { mutate } = useSWRConfig()
  const products = useProducts()
  const [mode, setMode] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [flash, setFlash] = useState(null)
  const [pendingDelete, setPendingDelete] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const categories = useMemo(
    () => [...new Set((products.data || []).map((p) => p.category).filter(Boolean))].sort(),
    [products.data],
  )

  const refresh = (id) => {
    mutate(PRODUCTS_KEY)
    mutate((key) => Array.isArray(key) && key[0] === 'product-search', undefined, { revalidate: true })
    if (id != null) {
      mutate(productKey(id))
      invalidateProductImage(id)
      mutate(productImageKey(id))
    }
  }

  const openForm = (next) => {
    setMode(next)
    setFormError('')
    setFlash(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async (values, imageFile) => {
    setSubmitting(true)
    setFormError('')
    const editing = mode?.type === 'edit' ? mode.product : null
    try {
      if (editing) {
        // The backend's PUT requires an image, so reuse the stored one when unchanged.
        const file = imageFile ?? (await getCurrentImageFile(editing.id))
        await updateProduct(editing.id, values, file)
        refresh(editing.id)
        setFlash({ message: `Saved changes to “${values.name}”.` })
      } else {
        await createProduct(values, imageFile)
        refresh()
        setFlash({ message: `Created “${values.name}”.` })
      }
      setMode(null)
    } catch (error) {
      setFormError(
        getErrorMessage(error, {
          action: editing ? 'update this product' : 'create a product',
          isAuthenticated,
          forbidden: SELLER_ONLY,
          notFound: editing ? 'This product no longer exists or its image could not be loaded.' : undefined,
        }),
      )
    } finally {
      setSubmitting(false)
    }
  }

  const confirmDelete = async () => {
    const product = pendingDelete
    setPendingDelete(null)
    setDeletingId(product.id)
    setFlash(null)
    try {
      await deleteProduct(product.id)
      refresh(product.id)
      setFlash({ message: `Deleted “${product.name}”.`, variant: 'secondary' })
    } catch (error) {
      setFlash({
        variant: 'danger',
        message: getErrorMessage(error, {
          action: 'delete this product',
          isAuthenticated,
          forbidden: SELLER_ONLY,
          notFound: 'This product was already removed.',
        }),
      })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3">
        <div className="d-flex flex-column gap-1">
          <p className="eyebrow mb-0">Seller tools</p>
          <h1 className="display-title mb-0">Manage products</h1>
          <p className="text-body-secondary mb-0 text-pretty">
            Available to seller and owner accounts. The server checks your permissions on every change.
          </p>
        </div>
        {!mode && (
          <button type="button" className="btn btn-primary" onClick={() => openForm({ type: 'create' })}>
            <i className="bi bi-plus-lg me-2" aria-hidden="true" />
            New product
          </button>
        )}
      </div>

      <FlashMessage flash={flash} onClose={() => setFlash(null)} />

      {mode && (
        <section className="panel" aria-labelledby="product-form-title">
          <h2 id="product-form-title" className="h5 mb-3">
            {mode.type === 'edit' ? `Edit “${mode.product.name}”` : 'New product'}
          </h2>
          {formError && (
            <div className="alert alert-danger" role="alert">
              {formError}
            </div>
          )}
          <ProductForm
            key={mode.type === 'edit' ? mode.product.id : 'create'}
            product={mode.type === 'edit' ? mode.product : null}
            categories={categories}
            submitting={submitting}
            onSubmit={handleSubmit}
            onCancel={() => setMode(null)}
          />
        </section>
      )}

      {pendingDelete && (
        <div className="alert alert-warning d-flex flex-column flex-sm-row align-items-sm-center gap-3" role="alertdialog" aria-labelledby="delete-confirm-text">
          <span id="delete-confirm-text" className="flex-grow-1">
            Delete <strong>{pendingDelete.name}</strong>? This can&apos;t be undone.
          </span>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setPendingDelete(null)}>
              Keep it
            </button>
            <button type="button" className="btn btn-sm btn-danger" onClick={confirmDelete} autoFocus>
              Delete
            </button>
          </div>
        </div>
      )}

      {products.error ? (
        <ErrorState
          message={getErrorMessage(products.error, { action: 'load products', isAuthenticated })}
          onRetry={() => products.mutate()}
        />
      ) : products.isLoading ? (
        <LoadingState label="Loading products…" />
      ) : (products.data || []).length === 0 ? (
        <EmptyState icon="bi-box-seam" title="No products yet">
          Create the first product to start the catalogue.
        </EmptyState>
      ) : (
        <ul className="manage-list" aria-label="Products">
          {products.data.map((product) => (
            <li key={product.id} className="manage-row">
              <ProductImage product={product} size="thumb" />
              <div className="d-flex flex-column gap-1 flex-grow-1 min-w-0">
                <span className="fw-semibold text-truncate">{product.name}</span>
                <span className="small text-body-secondary text-truncate">
                  {[product.brand, product.category].filter(Boolean).join(' · ') || '—'}
                </span>
              </div>
              <div className="d-none d-md-flex flex-column align-items-end gap-1 manage-meta">
                <span className="fw-semibold">{formatPrice(product.price)}</span>
                <StockBadge product={product} />
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => openForm({ type: 'edit', product })}
                  aria-label={`Edit ${product.name}`}
                >
                  <i className="bi bi-pencil" aria-hidden="true" />
                  <span className="d-none d-sm-inline ms-1">Edit</span>
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => setPendingDelete(product)}
                  disabled={deletingId === product.id}
                  aria-label={`Delete ${product.name}`}
                >
                  {deletingId === product.id ? (
                    <span className="spinner-border spinner-border-sm" aria-hidden="true" />
                  ) : (
                    <i className="bi bi-trash3" aria-hidden="true" />
                  )}
                  <span className="d-none d-sm-inline ms-1">Delete</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
