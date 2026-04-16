import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { productsApi } from '../api/products'
import { brandsApi } from '../api/brands'
import { ProductCard } from '../components/product/ProductCard'
import { ProductCardSkeleton } from '../components/ui/Skeleton'
import { Button } from '../components/ui/Button'

export function Home() {
  const { data: products, isLoading: productsLoading } = useQuery({
    queryKey: ['products', { page: 1, page_size: 4, sort_by: 'newest' }],
    queryFn: () => productsApi.list({ page: 1, page_size: 4, sort_by: 'newest' }),
  })

  const { data: brands } = useQuery({
    queryKey: ['brands'],
    queryFn: () => brandsApi.list(1, 20),
  })

  return (
    <div className="animate-fade-in">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 bg-luxury-black">
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg,
                #C9A84C 0px,
                #C9A84C 1px,
                transparent 1px,
                transparent 60px
              )`,
            }}
          />
        </div>

        {/* Content */}
        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-luxury-gold text-xs tracking-luxury uppercase mb-6"
          >
            Personal Shopper Service
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="font-display text-[clamp(4rem,12vw,9rem)] font-light leading-none tracking-luxury text-luxury-cream"
          >
            LUXBUY
          </motion.h1>

          <div className="gold-divider my-8 max-w-xs mx-auto" />

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-luxury-muted text-sm font-light tracking-wider max-w-md mx-auto leading-relaxed"
          >
            Curated access to the world's most exclusive brands.
            Delivered with precision and discretion.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mt-10"
          >
            <Link to="/catalog">
              <Button variant="gold" size="lg">Explore Catalog</Button>
            </Link>
            <Link to="/requests/new">
              <Button variant="outline" size="lg">Custom Request</Button>
            </Link>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[9px] tracking-luxury uppercase text-luxury-muted">Scroll</span>
          <div className="w-px h-12 bg-gradient-to-b from-luxury-gold to-transparent" />
        </motion.div>
      </section>

      {/* ── Brands strip ─────────────────────────────────────── */}
      {brands && brands.items.length > 0 && (
        <section className="border-y border-luxury-border py-8 overflow-hidden">
          <div className="flex gap-16 items-center animate-[scroll_20s_linear_infinite] whitespace-nowrap px-8">
            {[...brands.items, ...brands.items].map((b, i) => (
              <span key={`${b.id}-${i}`} className="font-display text-xl font-light text-luxury-muted hover:text-luxury-cream transition-colors cursor-default tracking-luxury flex-shrink-0">
                {b.name}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="flex items-end justify-between mb-12">
          <div>
            <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">
              New Arrivals
            </p>
            <h2 className="section-title">Featured Pieces</h2>
          </div>
          <Link
            to="/catalog"
            className="text-luxury-muted hover:text-luxury-cream text-xs tracking-widest uppercase transition-colors hidden md:block"
          >
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {productsLoading
            ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
            : products?.items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>

        <div className="text-center mt-10 md:hidden">
          <Link to="/catalog">
            <Button variant="outline">View All Products</Button>
          </Link>
        </div>
      </section>

      {/* ── Custom Request CTA ───────────────────────────────── */}
      <section className="border-t border-luxury-border">
        <div className="max-w-7xl mx-auto px-6 py-24 flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1">
            <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">
              Bespoke Service
            </p>
            <h2 className="section-title mb-4">Can't find it?</h2>
            <p className="text-luxury-muted text-sm font-light leading-relaxed max-w-md">
              If you're looking for a specific item not in our catalog — a limited edition, a
              sold-out piece, or a special collaboration — submit a custom request and we'll source
              it for you.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Link to="/requests/new">
              <Button variant="gold" size="lg">Submit a Request</Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
