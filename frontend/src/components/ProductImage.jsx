import { useProductImage } from '../hooks/useProducts'

export default function ProductImage({ product, size = 'card', className = '' }) {
  const { data: url, error, isLoading } = useProductImage(product?.id)
  const frameClass = `product-image product-image-${size} ${className}`

  if (url) {
    return (
      <div className={frameClass}>
        <img src={url} alt={product.name || 'Product image'} loading="lazy" />
      </div>
    )
  }

  let icon = 'bi-image'
  let label = 'No image'
  if (isLoading) {
    icon = null
    label = 'Loading image'
  } else if (error) {
    icon = 'bi-exclamation-triangle'
    label = 'Image unavailable'
  }

  return (
    <div className={`${frameClass} is-placeholder`} role="img" aria-label={`${product?.name || 'Product'}: ${label}`}>
      {icon ? (
        <i className={`bi ${icon}`} aria-hidden="true" />
      ) : (
        <span className="spinner-border spinner-border-sm" aria-hidden="true" />
      )}
      {size !== 'thumb' && <span>{label}</span>}
    </div>
  )
}
