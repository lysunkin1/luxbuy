import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { productsApi } from '../api/products'
import { ProductGrid } from '../components/product/ProductGrid'
import { ProductFilters } from '../components/product/ProductFilters'
import { Pagination } from '../components/ui/Pagination'
import type { ProductFilters as Filters } from '../types'

const DEFAULT_FILTERS: Filters = {
  page: 1,
  page_size: 12,
  sort_by: 'newest',
}

export function Catalog() {
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)

  const { data, isLoading } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => productsApi.list(filters),
  })

  const updateFilters = (partial: Partial<Filters>) =>
    setFilters((f) => ({ ...f, ...partial }))

  const resetFilters = () => setFilters(DEFAULT_FILTERS)

  return (
    <div className="max-w-7xl mx-auto px-6 py-16 animate-fade-in">
      {/* Page title */}
      <div className="mb-12">
        <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">Our Selection</p>
        <h1 className="section-title">Catalog</h1>
        {data && (
          <p className="text-luxury-muted text-sm font-light mt-2">
            {data.total} {data.total === 1 ? 'item' : 'items'}
          </p>
        )}
      </div>

      <div className="flex gap-12">
        {/* Desktop sidebar */}
        <div className="hidden md:block w-56 flex-shrink-0">
          <ProductFilters
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
          />
        </div>

        {/* Products */}
        <div className="flex-1 min-w-0">
          {/* Mobile filter toggle */}
          <div className="md:hidden mb-6">
            <button
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="border border-luxury-border text-luxury-muted text-xs tracking-widest uppercase px-4 py-2 hover:border-luxury-gold hover:text-luxury-cream transition-colors"
            >
              {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
            </button>
            {mobileFiltersOpen && (
              <div className="mt-6 p-4 border border-luxury-border">
                <ProductFilters
                  filters={filters}
                  onChange={updateFilters}
                  onReset={resetFilters}
                />
              </div>
            )}
          </div>

          <ProductGrid products={data?.items} isLoading={isLoading} count={12} />

          {data && data.pages > 1 && (
            <div className="flex justify-center mt-12">
              <Pagination
                page={data.page}
                pages={data.pages}
                onPageChange={(p) => updateFilters({ page: p })}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
