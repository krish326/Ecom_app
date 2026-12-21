import { Link, Outlet } from 'react-router-dom'
import { API_BASE_URL } from '../axios'
import { useAuth } from '../context/AuthContext'
import SiteNavbar from './SiteNavbar'

export default function Layout() {
  const { notice, dismissNotice, isAuthenticated } = useAuth()

  return (
    <div className="app-shell">
      <SiteNavbar />
      {notice && !isAuthenticated && (
        <div className="container pt-3">
          <div className="alert alert-warning d-flex align-items-center gap-2 mb-0" role="alert">
            <i className="bi bi-clock-history" aria-hidden="true" />
            <span className="flex-grow-1">{notice}</span>
            <Link to="/login" className="btn btn-sm btn-warning" onClick={dismissNotice}>
              Sign in
            </Link>
            <button type="button" className="btn-close" aria-label="Dismiss" onClick={dismissNotice} />
          </div>
        </div>
      )}
      <main className="container py-4 py-md-5 flex-grow-1">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container d-flex flex-column flex-sm-row justify-content-between gap-2">
          <span>ecom. storefront</span>
          <span>
            API: <code>{API_BASE_URL}</code>
          </span>
        </div>
      </footer>
    </div>
  )
}
