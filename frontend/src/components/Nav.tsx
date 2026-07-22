import { Link, NavLink } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useUser } from '../context/UserContext'

// Generic storefront categories (not tied to any real brand's product lineup).
const CATEGORIES = ['Store', 'Laptops', 'Phones', 'Tablets', 'Audio', 'Wearables']

export default function Nav() {
  const { count } = useCart()
  const { isAuthenticated, user } = useUser()

  return (
    <header className="nav">
      <div className="nav__inner">
        <Link to="/" className="nav__logo" aria-label="Squirrel Enterprise home">
          Squirrel Enterprise
        </Link>
        <nav className="nav__links" aria-label="Primary">
          {CATEGORIES.map((c) => (
            <a key={c} href="/" className="nav__link" onClick={(e) => e.preventDefault()}>
              {c}
            </a>
          ))}
        </nav>
        <div className="nav__actions">
          {isAuthenticated ? (
            <NavLink to="/profile" className="nav__account" title="Your profile">
              {user?.firstName || 'Account'}
            </NavLink>
          ) : (
            <NavLink to="/login" className="nav__account">
              Sign in
            </NavLink>
          )}
          <NavLink to="/cart" className="nav__bag" aria-label={`Bag, ${count} items`}>
            <svg viewBox="0 0 14 44" width="14" height="20" aria-hidden="true">
              <path
                fill="currentColor"
                d="M11.3 16.3h-1.2c0-1.7-1.4-3.1-3.1-3.1s-3.1 1.4-3.1 3.1H2.7c-.6 0-1.1.5-1.1 1.1v9.9c0 .9.7 1.6 1.6 1.6h7.6c.9 0 1.6-.7 1.6-1.6v-9.9c0-.6-.5-1.1-1.1-1.1zM7 14.4c1 0 1.9.8 1.9 1.9H5.1c0-1.1.9-1.9 1.9-1.9z"
              />
            </svg>
            {count > 0 && <span className="nav__badge">{count}</span>}
          </NavLink>
        </div>
      </div>
    </header>
  )
}
