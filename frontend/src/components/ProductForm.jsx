import { useEffect, useState } from 'react'
import { toDateInputValue } from '../utils/format'

const MAX_IMAGE_BYTES = 10 * 1024 * 1024

const emptyProduct = {
  name: '',
  brand: '',
  category: '',
  description: '',
  price: '',
  stockQuantity: '',
  releaseDate: '',
  productAvailable: true,
}

function toFormState(product) {
  if (!product) return emptyProduct
  return {
    name: product.name ?? '',
    brand: product.brand ?? '',
    category: product.category ?? '',
    description: product.description ?? '',
    price: product.price ?? '',
    stockQuantity: product.stockQuantity ?? '',
    releaseDate: toDateInputValue(product.releaseDate),
    productAvailable: Boolean(product.productAvailable),
  }
}

function validate(values, imageFile, isEdit) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Name is required.'
  if (values.name.length > 120) errors.name = 'Keep the name under 120 characters.'
  if (values.description.length > 2000) errors.description = 'Keep the description under 2000 characters.'
  const price = Number(values.price)
  if (values.price === '' || !Number.isFinite(price) || price < 0) errors.price = 'Enter a price of 0 or more.'
  const stock = Number(values.stockQuantity)
  if (values.stockQuantity === '' || !Number.isInteger(stock) || stock < 0)
    errors.stockQuantity = 'Enter a whole number of 0 or more.'
  if (!isEdit && !imageFile) errors.imageFile = 'An image is required.'
  if (imageFile && !imageFile.type.startsWith('image/')) errors.imageFile = 'Choose an image file.'
  if (imageFile && imageFile.size > MAX_IMAGE_BYTES) errors.imageFile = 'Image must be 10 MB or smaller.'
  return errors
}

export default function ProductForm({ product, categories = [], submitting, onSubmit, onCancel }) {
  const isEdit = Boolean(product)
  const [values, setValues] = useState(() => toFormState(product))
  const [imageFile, setImageFile] = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (!imageFile) {
      setPreview(null)
      return undefined
    }
    const url = URL.createObjectURL(imageFile)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [imageFile])

  const update = (field) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value
    setValues((current) => ({ ...current, [field]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = validate(values, imageFile, isEdit)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    onSubmit(
      {
        name: values.name.trim(),
        brand: values.brand.trim(),
        category: values.category.trim(),
        description: values.description.trim(),
        price: Number(values.price),
        stockQuantity: Number(values.stockQuantity),
        releaseDate: values.releaseDate || null,
        productAvailable: values.productAvailable,
      },
      imageFile,
    )
  }

  const field = (name) => ({
    id: `product-${name}`,
    className: `form-control${errors[name] ? ' is-invalid' : ''}`,
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `product-${name}-error` : undefined,
  })

  const errorText = (name) =>
    errors[name] && (
      <div id={`product-${name}-error`} className="invalid-feedback">
        {errors[name]}
      </div>
    )

  return (
    <form className="product-form" onSubmit={handleSubmit} noValidate>
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <label htmlFor="product-name" className="form-label">
            Name
          </label>
          <input {...field('name')} value={values.name} onChange={update('name')} maxLength={120} required />
          {errorText('name')}
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="product-brand" className="form-label">
            Brand
          </label>
          <input {...field('brand')} value={values.brand} onChange={update('brand')} maxLength={80} />
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="product-category" className="form-label">
            Category
          </label>
          <input
            {...field('category')}
            list="product-category-options"
            value={values.category}
            onChange={update('category')}
            maxLength={80}
          />
          <datalist id="product-category-options">
            {categories.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="product-price" className="form-label">
            Price
          </label>
          <input
            {...field('price')}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={values.price}
            onChange={update('price')}
            required
          />
          {errorText('price')}
        </div>
        <div className="col-6 col-md-3">
          <label htmlFor="product-stockQuantity" className="form-label">
            Stock
          </label>
          <input
            {...field('stockQuantity')}
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            value={values.stockQuantity}
            onChange={update('stockQuantity')}
            required
          />
          {errorText('stockQuantity')}
        </div>
        <div className="col-12">
          <label htmlFor="product-description" className="form-label">
            Description
          </label>
          <textarea
            {...field('description')}
            rows={4}
            value={values.description}
            onChange={update('description')}
            maxLength={2000}
          />
          {errorText('description')}
        </div>
        <div className="col-12 col-md-6">
          <label htmlFor="product-releaseDate" className="form-label">
            Release date
          </label>
          <input {...field('releaseDate')} type="date" value={values.releaseDate} onChange={update('releaseDate')} />
        </div>
        <div className="col-12 col-md-6 d-flex align-items-end">
          <div className="form-check form-switch mb-2">
            <input
              id="product-available"
              className="form-check-input"
              type="checkbox"
              role="switch"
              checked={values.productAvailable}
              onChange={update('productAvailable')}
            />
            <label className="form-check-label" htmlFor="product-available">
              Available for sale
            </label>
          </div>
        </div>
        <div className="col-12">
          <label htmlFor="product-imageFile" className="form-label">
            Image {isEdit && <span className="text-body-secondary fw-normal">(optional — keeps current image)</span>}
          </label>
          <input
            {...field('imageFile')}
            type="file"
            accept="image/*"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            required={!isEdit}
          />
          {errorText('imageFile')}
          {preview && <img src={preview} alt="Selected image preview" className="image-preview mt-3" />}
        </div>
      </div>
      <div className="d-flex flex-wrap justify-content-end gap-2 mt-4">
        <button type="button" className="btn btn-outline-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isEdit ? 'Save changes' : 'Create product'}
        </button>
      </div>
    </form>
  )
}
