import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { cartService } from '../cart/cartService'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { username, isAuthenticated } = useAuth()
  const [items, setItems] = useState([])
  const [isLoading, setIsLoading] = useState(Boolean(isAuthenticated))
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setError(null)

    if (!isAuthenticated) {
      cartService.clearLocal()
      setItems([])
      setIsLoading(false)
      return () => {
        active = false
      }
    }

    setItems([])
    setIsLoading(true)
    cartService.getItems()
      .then((nextItems) => {
        if (active) setItems(nextItems)
      })
      .catch((loadError) => {
        if (active) {
          setItems([])
          setError(loadError)
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [isAuthenticated, username])

  const run = useCallback(async (operation) => {
    try {
      const next = await operation()
      setItems(next)
      setError(null)
      return next
    } catch (operationError) {
      setError(operationError)
      throw operationError
    }
  }, [])

  const refresh = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const nextItems = await cartService.getItems()
      setItems(nextItems)
      return nextItems
    } catch (loadError) {
      setError(loadError)
      throw loadError
    } finally {
      setIsLoading(false)
    }
  }, [])

  const value = useMemo(() => {
    const count = items.reduce((sum, item) => sum + item.quantity, 0)
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return {
      items,
      count,
      subtotal,
      isPersistent: isAuthenticated,
      isLoading,
      error,
      refresh,
      getQuantity: (productId) => items.find((item) => item.productId === productId)?.quantity ?? 0,
      addItem: (product, quantity) => run(() => cartService.addItem(product, quantity)),
      updateQuantity: (productId, quantity) => run(() => cartService.updateQuantity(productId, quantity)),
      removeItem: (productId) => run(() => cartService.removeItem(productId)),
      clear: () => run(() => cartService.clear()),
    }
  }, [items, run, isAuthenticated, isLoading, error, refresh])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
