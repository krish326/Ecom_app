import API from '../axios'

const plainText = { responseType: 'text', transformResponse: (data) => data, skipAuth: true }

/** POST /register — returns the created username as plain text. No role is sent. */
export async function register({ username, password }) {
  const response = await API.post('/register', { username, password }, plainText)
  const createdUsername = typeof response.data === 'string' ? response.data.trim() : ''
  return createdUsername || username
}

/** POST /login — returns the JWT as a plain text body. */
export async function login({ username, password }) {
  const response = await API.post('/login', { username, password }, plainText)
  const token = typeof response.data === 'string' ? response.data.trim() : ''

  if (!token || token === 'Failure' || token.split('.').length !== 3) {
    throw new Error('Sign-in failed: the server did not return a valid token.')
  }
  return token
}
