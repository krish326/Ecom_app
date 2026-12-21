import { Link } from 'react-router-dom'

export function LoadingState({ label = 'Loading…' }) {
  return (
    <div className="status-view" role="status" aria-live="polite">
      <div className="spinner-border text-primary" aria-hidden="true" />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({ icon = 'bi-inbox', title, children, action }) {
  return (
    <div className="status-view empty">
      <i className={`bi ${icon} status-icon`} aria-hidden="true" />
      <h2 className="h5 mb-0">{title}</h2>
      {children && <p className="text-body-secondary mb-0 text-pretty">{children}</p>}
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry, showSignIn = false }) {
  return (
    <div className="alert alert-danger d-flex flex-column flex-sm-row align-items-sm-center gap-3" role="alert">
      <i className="bi bi-exclamation-octagon fs-5" aria-hidden="true" />
      <span className="flex-grow-1">{message}</span>
      <div className="d-flex gap-2">
        {showSignIn && (
          <Link to="/login" className="btn btn-sm btn-outline-danger">
            Sign in
          </Link>
        )}
        {onRetry && (
          <button type="button" className="btn btn-sm btn-danger" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    </div>
  )
}

export function FlashMessage({ flash, onClose }) {
  if (!flash) return null
  return (
    <div className={`alert alert-${flash.variant || 'success'} d-flex align-items-center gap-2`} role="status">
      <span className="flex-grow-1">{flash.message}</span>
      {onClose && <button type="button" className="btn-close" aria-label="Dismiss" onClick={onClose} />}
    </div>
  )
}
