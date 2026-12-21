import axios from 'axios'
import { clearToken, getToken, isTokenExpired } from './auth/tokenStorage'

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api').replace(
  /\/$/,
  '',
)

export const SESSION_EXPIRED_EVENT = 'ecom:session-expired'

function endSession() {
  clearToken()
  window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT))
}

const API = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
})

API.interceptors.request.use((config) => {
  // Public auth calls must never carry a stale token: the backend's JWT filter
  // rejects malformed/expired tokens even on permitAll routes.
  if (config.skipAuth) return config

  const token = getToken()
  if (!token) return config

  if (isTokenExpired(token)) {
    endSession()
    return config
  }

  config.headers.Authorization = `Bearer ${token}`
  return config
})

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const sentToken = Boolean(error.config?.headers?.Authorization)
    const method = (error.config?.method || 'get').toLowerCase()

    // 401 with a token means the token was rejected. A 403 on a plain read also
    // indicates a bad session (any authenticated user may read), e.g. after the
    // backend restarts and rotates its signing key. A 403 on a write is treated
    // as a permission decision and left to the caller.
    const invalidSession = sentToken && (status === 401 || (status === 403 && method === 'get'))

    if (invalidSession) {
      error.sessionExpired = true
      endSession()
    }

    return Promise.reject(error)
  },
)

export default API
