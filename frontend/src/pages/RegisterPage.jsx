import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { getErrorMessage } from '../api/errors'
import AuthCard from '../components/AuthCard'
import { useAuth } from '../context/AuthContext'

const MIN_PASSWORD = 6

export default function RegisterPage() {
  const { register, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', password: '', confirm: '' })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (isAuthenticated) return <Navigate to="/" replace />

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }))

  const validate = () => {
    const username = form.username.trim()
    if (username.length < 3) return 'Username must be at least 3 characters.'
    if (username.length > 50) return 'Username must be 50 characters or fewer.'
    if (/\s/.test(username)) return 'Username cannot contain spaces.'
    if (form.password.length < MIN_PASSWORD) return `Password must be at least ${MIN_PASSWORD} characters.`
    if (form.password !== form.confirm) return 'Passwords do not match.'
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const problem = validate()
    if (problem) {
      setError(problem)
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const username = await register({ username: form.username.trim(), password: form.password })
      navigate('/login', { replace: true, state: { registered: username, username } })
    } catch (err) {
      setError(
        getErrorMessage(err, {
          action: 'create your account',
          forbidden: 'The server refused to create this account. The username may already be taken.',
        }),
      )
      setSubmitting(false)
    }
  }

  return (
    <AuthCard
      title="Create an account"
      subtitle="Pick a username and password. You'll sign in right after."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      {error && (
        <div className="alert alert-danger mb-0" role="alert">
          {error}
        </div>
      )}
      <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="register-username" className="form-label">
            Username
          </label>
          <input
            id="register-username"
            className="form-control"
            autoComplete="username"
            value={form.username}
            onChange={update('username')}
            maxLength={50}
            required
          />
        </div>
        <div>
          <label htmlFor="register-password" className="form-label">
            Password
          </label>
          <input
            id="register-password"
            type="password"
            className="form-control"
            autoComplete="new-password"
            aria-describedby="password-help"
            value={form.password}
            onChange={update('password')}
            required
          />
          <div id="password-help" className="form-text">
            At least {MIN_PASSWORD} characters.
          </div>
        </div>
        <div>
          <label htmlFor="register-confirm" className="form-label">
            Confirm password
          </label>
          <input
            id="register-confirm"
            type="password"
            className="form-control"
            autoComplete="new-password"
            value={form.confirm}
            onChange={update('confirm')}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthCard>
  )
}
