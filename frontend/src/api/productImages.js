import { getProductImageBlob } from './productApi'
import { getStatus } from './errors'

// Fetch public image bytes through Axios and keep them as object URLs.
const objectUrls = new Map()

export async function loadProductImageUrl(id) {
  if (objectUrls.has(id)) return objectUrls.get(id)
  try {
    const blob = await getProductImageBlob(id)
    const url = URL.createObjectURL(blob)
    objectUrls.set(id, url)
    return url
  } catch (error) {
    if (getStatus(error) === 404) return null
    throw error
  }
}

export function invalidateProductImage(id) {
  const url = objectUrls.get(id)
  if (url) URL.revokeObjectURL(url)
  objectUrls.delete(id)
}

export function clearProductImages() {
  for (const url of objectUrls.values()) URL.revokeObjectURL(url)
  objectUrls.clear()
}

/** Rebuilds a File from the stored image so an edit can be saved without re-uploading. */
export async function getCurrentImageFile(id) {
  const blob = await getProductImageBlob(id)
  const extension = (blob.type.split('/')[1] || 'img').replace(/[^a-z0-9]/gi, '')
  return new File([blob], `product-${id}.${extension}`, { type: blob.type || 'application/octet-stream' })
}
