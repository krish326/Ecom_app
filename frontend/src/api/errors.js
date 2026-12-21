import { API_BASE_URL } from '../axios'

function extractServerMessage(data) {
  if (!data) return ''
  if (typeof data === 'string') {
    const text = data.trim()
    if (!text || text.startsWith('<') || text.length > 240 || text === 'Failure') return ''
    return text
  }
  if (typeof data === 'object' && typeof data.message === 'string' && data.message.trim()) {
    return data.message.trim()
  }
  return ''
}

export function getStatus(error) {
  return error?.response?.status ?? null
}

/**
 * Turns an Axios error into a sentence a shopper can act on.
 * @param {unknown} error
 * @param {{ action?: string, isAuthenticated?: boolean, forbidden?: string, notFound?: string }} options
 */
export function getErrorMessage(error, options = {}) {
  const { action = 'complete this request', isAuthenticated = false, forbidden, notFound } = options

  if (!error) return ''
  if (error.sessionExpired) return 'Your session is no longer valid. Please sign in again.'
  if (error.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.'

  if (!error.response) {
    if (error.isAxiosError) {
      return `Can't reach the store server at ${API_BASE_URL}. Make sure the backend is running.`
    }
    return error.message || 'Something went wrong. Please try again.'
  }

  const { status, data } = error.response
  const serverMessage = extractServerMessage(data)

  if (status === 400) {
    return serverMessage || `The server rejected the details sent to ${action}. Check the form and try again.`
  }
  if (status === 401) return `Please sign in to ${action}.`
  if (status === 403) {
    if (!isAuthenticated) return `Please sign in to ${action}.`
    return (
      forbidden ||
      `Your account isn't allowed to ${action}. If you believe this is wrong, sign out and sign in again.`
    )
  }
  if (status === 404) return notFound || serverMessage || 'We couldn’t find that item. It may have been removed.'
  if (status === 413) return 'That file is too large for the server. Choose an image under 10 MB.'
  if (status >= 500) {
    return serverMessage
      ? `The server couldn't ${action}: ${serverMessage}`
      : `The server hit an error while trying to ${action}. Please try again.`
  }

  return serverMessage || `Couldn't ${action} (error ${status}).`
}
