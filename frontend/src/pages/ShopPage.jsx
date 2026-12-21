import { useDeferredValue, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/errors'
import ProductCard from '../components/ProductCard'
import { EmptyState, ErrorState, FlashMessage, LoadingState } from '../components/StatusViews'
import { useAuth } from '../context/AuthContext'
import { useProductSearch, useProducts } from '../hooks/useProducts'

function matchesKeyword(product, keyword) {
  const needle = keyword.toLowerCase()
  return [product.name, product.description, product.brand, product.category].some((field) =>
    String(field || '').toLowerCase().includes(needle),
  )
}

export default function ShopPage() {
  const { isAuthenticated } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [flash, setFlash] = useState(location.state?.flash ?? null)
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('all')
  const [inStockOnly, setInStockOnly] = useState(false)
  const deferredKeyword = useDeferredValue(keyword.trim())

  const products = useProducts()
  const search = useProductSearch(deferredKeyword)

  const categories = useMemo(() => {
    const set = new Set((products.data || []).map((p) => p.category).filter(Boolean))
    return [...set].sort((a, b) => a.localeCompare(b))
  }, [products.data])

  // Signed-in users get the backend search (GET /product/search). That route
  // requires a token, so signed-out visitors get a local filter of /products.
  const usingServerSearch = isAuthenticated && Boolean(deferredKeyword)
  const source = usingServerSearch ? search : products

  const visible = useMemo(() => {
    let list = source.data || []
    if (!usingServerSearch && deferredKeyword) list = list.filter((p) => matchesKeyword(p, deferredKeyword))
    if (category !== 'all') list = list.filter((p) => p.category === category)
    if (inStockOnly) list = list.filter((p) => p.productAvailable && Number(p.stockQuantity) > 0)
    return list
  }, [source.data, usingServerSearch, deferredKeyword, category, inStockOnly])

  const hasFilters = Boolean(keyword.trim()) || category !== 'all' || inStockOnly
  const resetFilters = () => {
    setKeyword('')
    setCategory('all')
    setInStockOnly(false)
  }

  const dismissFlash = () => {
    setFlash(null)
    navigate(location.pathname, { replace: true, state: null })
  }

  return (
    <div className="d-flex flex-column gap-4">
      <FlashMessage flash={flash} onClose={dismissFlash} />

      <section className="shop-hero">
        <div className="d-flex flex-column gap-2">
          <p className="eyebrow mb-0">The catalogue</p>
          <h1 className="display-title text-balance mb-0">Everything in stock, in one place.</h1>
          <p className="text-body-secondary mb-0 text-pretty hero-copy">
            Browse the full range, search by name or brand, and filter by category.
            {!isAuthenticated && ' Sign in to see product photos and full details.'}
          </p>
        </div>
      </section>

      <section className="filter-bar" aria-label="Search and filters">
        <form className="search-field" role="search" onSubmit={(event) => event.preventDefault()}>
          <i className="bi bi-search" aria-hidden="true" />
          <label htmlFor="product-search" className="visually-hidden">
            Search products
          </label>
          <input
            id="product-search"
            type="search"
            className="form-control"
            placeholder="Search products, brands, categories"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
          />
          {search.isValidating && usingServerSearch && (
            <span className="spinner-border spinner-border-sm text-body-secondary" aria-label="Searching" />
          )}
        </form>
        <div className="d-flex flex-wrap align-items-center gap-3">
          <label htmlFor="category-filter" className="visually-hidden">
            Category
          </label>
          <select
            id="category-filter"
            className="form-select category-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <div className="form-check form-switch mb-0">
            <input
              id="in-stock-only"
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={inStockOnly}
              onChange={(event) => setInStockOnly(event.target.checked)}
            />
            <label className="form-check-label" htmlFor="in-stock-only">
              In stock only
            </label>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <div className="category-chips" role="group" aria-label="Quick category filter">
          {['all', ...categories].map((name) => (
            <button
              key={name}
              type="button"
              className={`chip${category === name ? ' active' : ''}`}
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name === 'all' ? 'All' : name}
            </button>
          ))}
        </div>
      )}

      {source.error ? (
        <ErrorState
          message={getErrorMessage(source.error, { action: 'load products', isAuthenticated })}
          onRetry={() => source.mutate()}
        />
      ) : source.isLoading && !source.data ? (
        <LoadingState label={usingServerSearch ? 'Searching…' : 'Loading products…'} />
      ) : visible.length === 0 ? (
        hasFilters ? (
          <EmptyState
            icon="bi-search"
            title="No products match your filters"
            action={
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={resetFilters}>
                Clear filters
              </button>
            }
          >
            Try a different keyword or category.
          </EmptyState>
        ) : (
          <EmptyState icon="bi-box-seam" title="No products yet">
            The catalogue is empty. Sellers can add products from the management page.
          </EmptyState>
        )
      ) : (
        <>
          <p className="result-count mb-0" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'product' : 'products'}
          </p>
          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
