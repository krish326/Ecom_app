const TOKEN_KEY = 'ecom.authToken'

export function getToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token) {
  sessionStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // sessionStorage unavailable (e.g. privacy mode); nothing to clear
  }
}

// Claims are decoded only for UX (showing the username, scheduling expiry).
// They are NOT verified here; the backend remains the authority on every request.
export function decodeTokenClaims(token) {
  try {
    const part = token.split('.')[1]
    const base64 = part.replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function getTokenExpiry(token) {
  const claims = token ? decodeTokenClaims(token) : null
  return claims?.exp ? claims.exp * 1000 : null
}

export function isTokenExpired(token, skewMs = 5000) {
  if (!token) return true
  const expiry = getTokenExpiry(token)
  if (!expiry) return false
  return expiry <= Date.now() + skewMs
}
