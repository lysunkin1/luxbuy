import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { useQuery } from '@tanstack/react-query'
import { cartApi } from '../../api/cart'
import { authApi } from '../../api/auth'

export function Header() {
  const { isAuthenticated, logout, accessToken } = useAuthStore()
  const { openCart } = useUIStore()
  const navigate = useNavigate()

  const { data: cart } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated(),
  })

  const cartCount = cart?.items.reduce((s, i) => s + i.quantity, 0) ?? 0

  const handleLogout = async () => {
    try { await authApi.logout() } catch {}
    logout()
    navigate('/')
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-luxury-black/95 backdrop-blur-sm border-b border-luxury-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="font-display text-2xl font-light tracking-luxury text-luxury-gold"
        >
          LUXBUY
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/catalog" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
            Catalog
          </NavLink>
          {isAuthenticated() && (
            <>
              <NavLink to="/orders" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
                Orders
              </NavLink>
              <NavLink to="/requests" className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
                Requests
              </NavLink>
            </>
          )}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-4">
          {isAuthenticated() ? (
            <>
              {/* Cart */}
              <button
                onClick={openCart}
                className="relative p-2 text-luxury-muted hover:text-luxury-cream transition-colors"
                aria-label="Open cart"
              >
                <CartIcon />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-luxury-gold text-luxury-black text-[9px] flex items-center justify-center font-medium">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>

              {/* Profile */}
              <NavLink to="/profile" className="nav-link hidden md:block">Profile</NavLink>

              {/* Logout */}
              <button onClick={handleLogout} className="nav-link">
                Sign out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Sign in</Link>
              <Link
                to="/register"
                className="border border-luxury-gold text-luxury-gold text-[10px] tracking-widest uppercase px-4 py-2 hover:bg-luxury-gold hover:text-luxury-black transition-colors"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  )
}
