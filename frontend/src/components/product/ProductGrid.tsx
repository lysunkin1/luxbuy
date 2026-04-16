import { ProductCard } from './ProductCard'
import { ProductCardSkeleton } from '../ui/Skeleton'
import type { Product } from '../../types'

interface ProductGridProps {
  products?: Product[]
  isLoading?: boolean
  count?: number
}

export function ProductGrid({ products, isLoading, count = 8 }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {Array.from({ length: count }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4">
        <p className="font-display text-3xl font-light text-luxury-muted">No items found</p>
        <p className="text-luxury-muted text-sm font-light">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
