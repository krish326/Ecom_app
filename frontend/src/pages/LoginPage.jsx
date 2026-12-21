import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { getErrorMessage, getStatus } from '../api/errors'
import AuthCard from '../components/AuthCard'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ username: location.state?.username || '', password: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const registered = location.state?.registered

  const destination = location.state?.from?.pathname || '/'

  if (isAuthenticated && !submitting) return <Navigate to={destination} replace />

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!form.username.trim() || !form.password) {
      setError('Enter your username and password.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      await login({ username: form.username.trim(), password: form.password })
      navigate(destination, { replace: true })
    } catch (err) {
      const status = getStatus(err)
      setError(
        status === 401 || status === 403
          ? 'Incorrect username or password.'
          : getErrorMessage(err, { action: 'sign you in' }),
      )
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Sign in"
      subtitle="Welcome back. Sign in to see product photos, search, and manage products."
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {registered && !error && (
        <div className="alert alert-success mb-0" role="status">
          Account created for <strong>{registered}</strong>. Sign in to continue.
        </div>
      )}
      {error && (
        <div className="alert alert-danger mb-0" role="alert">
          {error}
        </div>
      )}
      <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="login-username" className="form-label">
            Username
          </label>
          <input
            id="login-username"
            className="form-control"
            autoComplete="username"
            value={form.username}
            onChange={update('username')}
            required
          />
        </div>
        <div>
          <label htmlFor="login-password" className="form-label">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            className="form-control"
            autoComplete="current-password"
            value={form.password}
            onChange={update('password')}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthCard>
  )
}
