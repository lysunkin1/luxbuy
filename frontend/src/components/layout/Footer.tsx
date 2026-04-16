import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t border-luxury-border mt-32">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* Brand */}
          <div>
            <p className="font-display text-3xl font-light tracking-luxury text-luxury-gold mb-4">
              LUXBUY
            </p>
            <p className="text-luxury-muted text-sm font-light leading-relaxed max-w-xs">
              Personal shopper service for premium and luxury brand goods. Sourced with care, delivered with discretion.
            </p>
          </div>

          {/* Links */}
          <div>
            <p className="text-xs tracking-widest uppercase text-luxury-muted mb-4">Explore</p>
            <ul className="space-y-3">
              {[
                { to: '/catalog', label: 'Catalog' },
                { to: '/requests/new', label: 'Custom Request' },
                { to: '/orders', label: 'My Orders' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-luxury-muted hover:text-luxury-cream text-sm font-light transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <p className="text-xs tracking-widest uppercase text-luxury-muted mb-4">Account</p>
            <ul className="space-y-3">
              {[
                { to: '/login', label: 'Sign In' },
                { to: '/register', label: 'Create Account' },
                { to: '/profile', label: 'My Profile' },
              ].map(({ to, label }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-luxury-muted hover:text-luxury-cream text-sm font-light transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="gold-divider my-10" />

        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-luxury-muted text-xs font-light tracking-wider">
            © {new Date().getFullYear()} LuxBuy. All rights reserved.
          </p>
          <p className="text-luxury-muted text-xs font-light tracking-widest uppercase">
            Premium · Exclusive · Curated
          </p>
        </div>
      </div>
    </footer>
  )
}
