import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { SESSION_EXPIRED_EVENT } from '../axios'
import * as authApi from '../api/authApi'
import { clearProductImages } from '../api/productImages'
import {
  clearToken,
  decodeTokenClaims,
  getToken,
  getTokenExpiry,
  isTokenExpired,
  setToken,
} from '../auth/tokenStorage'

const AuthContext = createContext(null)

function readInitialToken() {
  const token = getToken()
  if (token && isTokenExpired(token)) {
    clearToken()
    return null
  }
  return token
}

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(readInitialToken)
  const [notice, setNotice] = useState(null)

  const endSession = useCallback((message) => {
    clearToken()
    clearProductImages()
    setTokenState(null)
    setNotice(message)
  }, [])

  useEffect(() => {
    const onExpired = () => endSession('Your session expired or was rejected by the server. Please sign in again.')
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [endSession])

  useEffect(() => {
    const expiry = getTokenExpiry(token)
    if (!token || !expiry) return undefined
    const timer = setTimeout(
      () => endSession('Your session expired. Please sign in again.'),
      Math.max(0, expiry - Date.now()),
    )
    return () => clearTimeout(timer)
  }, [token, endSession])

  const login = useCallback(async (credentials) => {
    const newToken = await authApi.login(credentials)
    setToken(newToken)
    clearProductImages()
    setTokenState(newToken)
    setNotice(null)
  }, [])

  const logout = useCallback(() => {
    clearToken()
    clearProductImages()
    setTokenState(null)
    setNotice(null)
  }, [])

  const value = useMemo(() => {
    const claims = token ? decodeTokenClaims(token) : null
    return {
      isAuthenticated: Boolean(token),
      username: claims?.sub ?? null,
      expiresAt: getTokenExpiry(token),
      login,
      logout,
      register: authApi.register,
      notice,
      dismissNotice: () => setNotice(null),
    }
  }, [token, login, logout, notice])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
