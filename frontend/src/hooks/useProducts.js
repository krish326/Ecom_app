import useSWR from 'swr'
import { getProduct, getProducts, searchProducts } from '../api/productApi'
import { loadProductImageUrl } from '../api/productImages'
import { useAuth } from '../context/AuthContext'

export const PRODUCTS_KEY = 'products'
export const productKey = (id) => ['product', String(id)]
export const productImageKey = (id) => ['product-image', String(id)]

export function useProducts() {
  return useSWR(PRODUCTS_KEY, getProducts)
}

/** Server search needs a token; returns null data when signed out. */
export function useProductSearch(keyword) {
  const { isAuthenticated } = useAuth()
  const trimmed = keyword.trim()
  return useSWR(isAuthenticated && trimmed ? ['product-search', trimmed] : null, () => searchProducts(trimmed), {
    keepPreviousData: true,
  })
}

export function useProduct(id) {
  const { isAuthenticated } = useAuth()
  return useSWR(isAuthenticated && id ? productKey(id) : null, () => getProduct(id))
}

export function useProductImage(id) {
  return useSWR(id != null ? productImageKey(id) : null, () => loadProductImageUrl(id), {
    revalidateIfStale: false,
  })
}
