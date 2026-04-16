import { useQuery } from '@tanstack/react-query'
import { brandsApi } from '../../api/brands'
import { categoriesApi } from '../../api/categories'
import type { ProductFilters } from '../../types'

interface ProductFiltersProps {
  filters: ProductFilters
  onChange: (f: Partial<ProductFilters>) => void
  onReset: () => void
}

export function ProductFilters({ filters, onChange, onReset }: ProductFiltersProps) {
  const { data: brandsData } = useQuery({
    queryKey: ['brands'],
    queryFn: () => brandsApi.list(1, 50),
  })
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: categoriesApi.list,
  })

  return (
    <aside className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <p className="text-xs tracking-widest uppercase text-luxury-muted">Filters</p>
        <button onClick={onReset} className="text-[10px] tracking-widest uppercase text-luxury-gold hover:text-luxury-gold-light transition-colors">
          Reset
        </button>
      </div>

      {/* Search */}
      <FilterSection title="Search">
        <input
          type="text"
          placeholder="Search products…"
          value={filters.search ?? ''}
          onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
          className="input-luxury text-sm"
        />
      </FilterSection>

      {/* Brand */}
      <FilterSection title="Brand">
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="brand"
              checked={!filters.brand_id}
              onChange={() => onChange({ brand_id: undefined, page: 1 })}
              className="accent-luxury-gold"
            />
            <span className="text-xs text-luxury-muted group-hover:text-luxury-cream transition-colors font-light">
              All brands
            </span>
          </label>
          {brandsData?.items.map((b) => (
            <label key={b.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="brand"
                checked={filters.brand_id === b.id}
                onChange={() => onChange({ brand_id: b.id, page: 1 })}
                className="accent-luxury-gold"
              />
              <span className="text-xs text-luxury-muted group-hover:text-luxury-cream transition-colors font-light">
                {b.name}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Category */}
      <FilterSection title="Category">
        <div className="flex flex-col gap-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="radio"
              name="category"
              checked={!filters.category_id}
              onChange={() => onChange({ category_id: undefined, page: 1 })}
              className="accent-luxury-gold"
            />
            <span className="text-xs text-luxury-muted group-hover:text-luxury-cream transition-colors font-light">
              All categories
            </span>
          </label>
          {categories?.map((c) => (
            <label key={c.id} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={filters.category_id === c.id}
                onChange={() => onChange({ category_id: c.id, page: 1 })}
                className="accent-luxury-gold"
              />
              <span className="text-xs text-luxury-muted group-hover:text-luxury-cream transition-colors font-light">
                {c.name}
              </span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Price range */}
      <FilterSection title="Price Range">
        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Min"
            value={filters.min_price ?? ''}
            onChange={(e) => onChange({ min_price: e.target.value || undefined, page: 1 })}
            className="input-luxury text-sm w-full"
            min={0}
          />
          <span className="text-luxury-border">—</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.max_price ?? ''}
            onChange={(e) => onChange({ max_price: e.target.value || undefined, page: 1 })}
            className="input-luxury text-sm w-full"
            min={0}
          />
        </div>
      </FilterSection>

      {/* Sort */}
      <FilterSection title="Sort By">
        <select
          value={filters.sort_by ?? 'newest'}
          onChange={(e) => onChange({ sort_by: e.target.value as ProductFilters['sort_by'], page: 1 })}
          className="input-luxury text-sm bg-luxury-surface"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </FilterSection>
    </aside>
  )
}

function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[10px] tracking-widest uppercase text-luxury-muted border-b border-luxury-border pb-2">
        {title}
      </p>
      {children}
    </div>
  )
}
