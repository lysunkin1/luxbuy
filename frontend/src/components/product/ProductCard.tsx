import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi } from '../../api/cart'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import type { Product } from '../../types'

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { isAuthenticated } = useAuthStore()
  const { openCart } = useUIStore()
  const queryClient = useQueryClient()
  const [imgError, setImgError] = useState(false)

  const addToCart = useMutation({
    mutationFn: () => cartApi.addItem(product.id, 1),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      openCart()
    },
  })

  const image = product.images?.[0]
  const price = parseFloat(product.price)

  return (
    <div className="group flex flex-col">
      {/* Image */}
      <Link to={`/products/${product.id}`} className="block overflow-hidden bg-luxury-surface aspect-[3/4] relative">
        {image && !imgError ? (
          <img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-display text-4xl font-light text-luxury-border">
              {product.brand.name[0]}
            </span>
          </div>
        )}

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-luxury-black/70 flex items-center justify-center">
            <span className="text-luxury-muted text-xs tracking-widest uppercase">Sold Out</span>
          </div>
        )}

        {/* Quick add overlay */}
        {product.stock > 0 && isAuthenticated() && (
          <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button
              onClick={(e) => { e.preventDefault(); addToCart.mutate() }}
              disabled={addToCart.isPending}
              className="w-full bg-luxury-gold text-luxury-black text-[10px] tracking-widest uppercase py-3 hover:bg-luxury-gold-light transition-colors"
            >
              {addToCart.isPending ? 'Adding…' : 'Add to Cart'}
            </button>
          </div>
        )}
      </Link>

      {/* Info */}
      <div className="mt-3 px-0.5 space-y-1">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted">
          {product.brand.name}
        </p>
        <Link to={`/products/${product.id}`}>
          <p className="text-sm font-light text-luxury-cream hover:text-luxury-gold transition-colors line-clamp-1">
            {product.name}
          </p>
        </Link>
        <p className="text-sm text-luxury-gold font-light">
          {price.toLocaleString('en-US', { style: 'currency', currency: product.currency })}
        </p>
      </div>
    </div>
  )
}
