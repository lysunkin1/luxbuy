import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { productsApi } from '../api/products'
import { cartApi } from '../api/cart'
import { useAuthStore } from '../store/authStore'
import { useUIStore } from '../store/uiStore'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'
import { Badge } from '../components/ui/Badge'

export function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const { isAuthenticated } = useAuthStore()
  const { openCart } = useUIStore()
  const queryClient = useQueryClient()
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [imgError, setImgError] = useState(false)

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productsApi.getById(id!),
    enabled: !!id,
  })

  const addToCart = useMutation({
    mutationFn: () => cartApi.addItem(product!.id, qty),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      setAdded(true)
      setTimeout(() => setAdded(false), 2000)
      openCart()
    },
  })

  if (isLoading) return <ProductDetailSkeleton />
  if (!product) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="font-display text-2xl text-luxury-muted">Product not found</p>
    </div>
  )

  const price = parseFloat(product.price)
  const image = product.images?.[0]

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex gap-2 items-center text-[10px] tracking-widest uppercase text-luxury-muted mb-10">
        <Link to="/" className="hover:text-luxury-cream transition-colors">Home</Link>
        <span>/</span>
        <Link to="/catalog" className="hover:text-luxury-cream transition-colors">Catalog</Link>
        <span>/</span>
        <span className="text-luxury-cream">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-16 items-start">
        {/* Image */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="aspect-[3/4] bg-luxury-surface overflow-hidden"
        >
          {image && !imgError ? (
            <img
              src={image}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="font-display text-8xl font-light text-luxury-border">
                {product.brand.name[0]}
              </span>
            </div>
          )}
        </motion.div>

        {/* Info */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="sticky top-24"
        >
          <div className="flex items-center gap-3 mb-2">
            <Link
              to={`/catalog?brand_id=${product.brand_id}`}
              className="text-luxury-gold text-xs tracking-widest uppercase hover:text-luxury-gold-light transition-colors"
            >
              {product.brand.name}
            </Link>
            {product.stock === 0 && (
              <Badge variant="error">Sold Out</Badge>
            )}
          </div>

          <h1 className="font-display text-4xl md:text-5xl font-light text-luxury-cream leading-tight mb-4">
            {product.name}
          </h1>

          {product.sku && (
            <p className="text-[10px] tracking-widest text-luxury-muted uppercase mb-6">
              SKU: {product.sku}
            </p>
          )}

          <div className="gold-divider mb-6" />

          <p className="font-display text-3xl font-light text-luxury-gold mb-6">
            {price.toLocaleString('en-US', { style: 'currency', currency: product.currency })}
          </p>

          {product.description && (
            <p className="text-luxury-muted text-sm font-light leading-relaxed mb-8">
              {product.description}
            </p>
          )}

          {/* Attributes */}
          {product.attributes && Object.keys(product.attributes).length > 0 && (
            <div className="space-y-2 mb-8">
              {Object.entries(product.attributes).map(([k, v]) => (
                <div key={k} className="flex justify-between text-xs border-b border-luxury-border pb-2">
                  <span className="text-luxury-muted capitalize tracking-wider">{k}</span>
                  <span className="text-luxury-cream font-light">{v as string}</span>
                </div>
              ))}
            </div>
          )}

          {/* Category */}
          <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-8">
            Category: {product.category.name}
          </p>

          {/* Add to cart */}
          {product.stock > 0 && isAuthenticated() && (
            <div className="flex gap-3 items-center">
              {/* Qty */}
              <div className="flex items-center border border-luxury-border">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-10 h-12 text-luxury-muted hover:text-luxury-cream transition-colors text-lg"
                >
                  −
                </button>
                <span className="w-10 text-center text-sm text-luxury-cream">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="w-10 h-12 text-luxury-muted hover:text-luxury-cream transition-colors text-lg"
                >
                  +
                </button>
              </div>

              <Button
                variant={added ? 'outline' : 'gold'}
                size="lg"
                loading={addToCart.isPending}
                onClick={() => addToCart.mutate()}
                className="flex-1"
              >
                {added ? '✓ Added' : 'Add to Cart'}
              </Button>
            </div>
          )}

          {!isAuthenticated() && product.stock > 0 && (
            <Link to="/login">
              <Button variant="outline" size="lg" fullWidth>Sign in to Purchase</Button>
            </Link>
          )}

          {product.stock > 0 && (
            <p className="text-[10px] tracking-widest uppercase text-luxury-muted mt-3">
              {product.stock} in stock
            </p>
          )}
        </motion.div>
      </div>
    </div>
  )
}

function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-6 py-16 grid md:grid-cols-2 gap-16">
      <Skeleton className="aspect-[3/4]" />
      <div className="space-y-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-10 w-3/4" />
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  )
}
