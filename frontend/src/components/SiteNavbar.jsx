import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const linkClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

export default function SiteNavbar() {
  const { isAuthenticated, username, logout } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  const handleLogout = () => {
    logout()
    close()
    navigate('/', { state: { flash: { message: 'You have been signed out.', variant: 'secondary' } } })
  }

  return (
    <header className="site-header">
      <nav className="navbar navbar-expand-md container" aria-label="Main">
        <Link to="/" className="navbar-brand brand-mark" onClick={close}>
          ecom<span>.</span>
        </Link>

        <div className="d-flex align-items-center gap-2 order-md-last">
          <NavLink to="/cart" className="btn btn-cart" onClick={close} aria-label={`Cart, ${count} items`}>
            <i className="bi bi-bag" aria-hidden="true" />
            {count > 0 && <span className="cart-count">{count}</span>}
          </NavLink>
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="main-nav"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <i className={`bi ${open ? 'bi-x-lg' : 'bi-list'}`} aria-hidden="true" />
          </button>
        </div>

        <div className={`collapse navbar-collapse${open ? ' show' : ''}`} id="main-nav">
          <ul className="navbar-nav me-auto gap-md-1">
            <li className="nav-item">
              <NavLink to="/" end className={linkClass} onClick={close}>
                Shop
              </NavLink>
            </li>
            {isAuthenticated && (
              <li className="nav-item">
                <NavLink to="/manage" className={linkClass} onClick={close}>
                  Manage products
                </NavLink>
              </li>
            )}
          </ul>

          <div className="d-flex flex-column flex-md-row align-items-md-center gap-2 py-3 py-md-0 me-md-2">
            {isAuthenticated ? (
              <>
                <span className="signed-in-chip" title="Signed in">
                  <span className="signed-in-dot" aria-hidden="true" />
                  <span className="text-truncate">{username || 'Signed in'}</span>
                </span>
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={handleLogout}>
                  Sign out
                </button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn-sm btn-outline-secondary" onClick={close}>
                  Sign in
                </NavLink>
                <NavLink to="/register" className="btn btn-sm btn-primary" onClick={close}>
                  Create account
                </NavLink>
              </>
            )}
          </div>
        </div>
      </nav>
    </header>
  )
}
