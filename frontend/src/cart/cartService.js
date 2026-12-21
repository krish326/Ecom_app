import API from '../axios'
import { getToken } from '../auth/tokenStorage'

let guestItems = []

const MAX_PER_ITEM = 99

function snapshot() {
  return guestItems.map((item) => ({ ...item }))
}

function fromServerItem(item) {
  return {
    productId: Number(item.productId),
    name: item.name,
    brand: item.brand,
    category: item.category,
    price: Number(item.price) || 0,
    stockQuantity: Number(item.stockQuantity) || 0,
    quantity: Number(item.quantity) || 0,
  }
}

async function getServerItems() {
  const { data } = await API.get('/cart')
  return Array.isArray(data) ? data.map(fromServerItem) : []
}

function clampQuantity(quantity, stockQuantity) {
  const limit = Math.max(0, Math.min(MAX_PER_ITEM, Number(stockQuantity) || 0))
  const whole = Math.floor(Number(quantity) || 0)
  return Math.max(0, Math.min(whole, limit))
}

export const cartService = {
  async getItems() {
    return getToken() ? getServerItems() : snapshot()
  },

  async addItem(product, quantity = 1) {
    if (getToken()) {
      const productId = Number(product.id)
      const currentItems = await getServerItems()
      const existing = currentItems.find((item) => item.productId === productId)
      const stockQuantity = Number(product.stockQuantity) || existing?.stockQuantity || 0
      const desired = (existing?.quantity || 0) + quantity
      const nextQuantity = clampQuantity(desired, stockQuantity)

      if (nextQuantity <= (existing?.quantity || 0)) return currentItems

      if (existing) {
        await API.put('/cart', { productId, quantity: nextQuantity })
      } else {
        await API.post('/cart/add', { productId, quantity: nextQuantity })
      }
      return getServerItems()
    }

    const existing = guestItems.find((item) => item.productId === product.id)
    const desired = (existing?.quantity || 0) + quantity
    const nextQuantity = clampQuantity(desired, product.stockQuantity)

    if (nextQuantity <= 0) return snapshot()

    if (existing) {
      guestItems = guestItems.map((item) =>
        item.productId === product.id
          ? { ...item, quantity: nextQuantity, stockQuantity: product.stockQuantity, price: Number(product.price) }
          : item,
      )
    } else {
      guestItems = [
        ...guestItems,
        {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          category: product.category,
          price: Number(product.price) || 0,
          stockQuantity: product.stockQuantity,
          quantity: nextQuantity,
        },
      ]
    }
    return snapshot()
  },

  async updateQuantity(productId, quantity) {
    if (getToken()) {
      const items = await getServerItems()
      const item = items.find((cartItem) => cartItem.productId === Number(productId))
      if (!item) return items

      const nextQuantity = clampQuantity(quantity, item.stockQuantity)
      if (nextQuantity <= 0) {
        await API.delete('/cart/delete', { data: { productId: item.productId } })
      } else if (nextQuantity !== item.quantity) {
        await API.put('/cart', { productId: item.productId, quantity: nextQuantity })
      } else {
        return items
      }
      return getServerItems()
    }

    guestItems = guestItems
      .map((item) =>
        item.productId === productId ? { ...item, quantity: clampQuantity(quantity, item.stockQuantity) } : item,
      )
      .filter((item) => item.quantity > 0)
    return snapshot()
  },

  async removeItem(productId) {
    if (getToken()) {
      await API.delete('/cart/delete', { data: { productId: Number(productId) } })
      return getServerItems()
    }

    guestItems = guestItems.filter((item) => item.productId !== productId)
    return snapshot()
  },

  async clear() {
    if (getToken()) {
      const items = await getServerItems()
      await Promise.all(items.map((item) => API.delete('/cart/delete', { data: { productId: item.productId } })))
      return getServerItems()
    }

    guestItems = []
    return snapshot()
  },

  clearLocal() {
    guestItems = []
  },
}
