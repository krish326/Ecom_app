import API from '../axios'

const WRITABLE_FIELDS = [
  'name',
  'description',
  'brand',
  'price',
  'category',
  'stockQuantity',
  'productAvailable',
  'releaseDate',
]

function toProductPayload(product) {
  const payload = {}
  for (const field of WRITABLE_FIELDS) {
    if (product[field] !== undefined) payload[field] = product[field]
  }
  return payload
}

function buildProductFormData(product, imageFile) {
  const formData = new FormData()
  formData.append(
    'product',
    new Blob([JSON.stringify(toProductPayload(product))], { type: 'application/json' }),
  )
  formData.append('imageFile', imageFile)
  return formData
}

/** GET /products — public */
export async function getProducts() {
  const { data } = await API.get('/products')
  return Array.isArray(data) ? data : []
}

/** GET /product/{id} — requires a token */
export async function getProduct(id) {
  const { data } = await API.get(`/product/${encodeURIComponent(id)}`)
  return data
}

/** GET /product/search?keyword= — requires a token */
export async function searchProducts(keyword) {
  const { data } = await API.get('/product/search', { params: { keyword } })
  return Array.isArray(data) ? data : []
}

/** GET /product/{id}/image — public; returns the raw image bytes as a Blob */
export async function getProductImageBlob(id) {
  const { data } = await API.get(`/product/${encodeURIComponent(id)}/image`, { responseType: 'blob' })
  return data
}

/** POST /product — multipart: "product" (JSON) + "imageFile" */
export async function createProduct(product, imageFile) {
  const { data } = await API.post('/product', buildProductFormData(product, imageFile))
  return data
}

/** PUT /product/{id} — multipart, the backend requires an image file */
export async function updateProduct(id, product, imageFile) {
  await API.put(`/product/${encodeURIComponent(id)}`, buildProductFormData(product, imageFile))
}

/** DELETE /product/{id} */
export async function deleteProduct(id) {
  await API.delete(`/product/${encodeURIComponent(id)}`)
}
