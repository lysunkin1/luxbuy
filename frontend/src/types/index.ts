// ─── Auth ────────────────────────────────────────────────────────────────────

export interface UserRead {
  id: string
  email: string
  full_name: string
  phone: string | null
  role: 'client' | 'admin'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  full_name: string
  phone?: string
}

// ─── Brands ──────────────────────────────────────────────────────────────────

export interface Brand {
  id: string
  name: string
  slug: string
  description: string | null
  logo_url: string | null
  is_active: boolean
  created_at: string
}

// ─── Categories ──────────────────────────────────────────────────────────────

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  parent_id: string | null
  is_active: boolean
  created_at: string
  children: Category[]
}

// ─── Products ────────────────────────────────────────────────────────────────

export interface Product {
  id: string
  name: string
  slug: string
  description: string | null
  price: string
  currency: string
  stock: number
  sku: string | null
  brand_id: string
  category_id: string
  is_active: boolean
  images: string[] | null
  attributes: Record<string, string> | null
  created_at: string
  updated_at: string
  brand: Brand
  category: Category
}

// ─── Cart ────────────────────────────────────────────────────────────────────

export interface CartItem {
  id: string
  product_id: string
  quantity: number
  unit_price: string
  product: Product
}

export interface Cart {
  id: string
  user_id: string
  items: CartItem[]
}

// ─── Orders ──────────────────────────────────────────────────────────────────

export type OrderStatus = 'pending' | 'confirmed' | 'paid' | 'shipped' | 'delivered' | 'cancelled'

export interface ShippingAddress {
  street: string
  city: string
  country: string
  zip_code: string
}

export interface OrderItem {
  id: string
  product_id: string | null
  quantity: number
  unit_price: string
  product_snapshot: {
    name: string
    sku: string | null
    brand_id: string
    price: string
    currency: string
  }
}

export interface Order {
  id: string
  user_id: string
  status: OrderStatus
  total_amount: string
  currency: string
  shipping_address: ShippingAddress
  notes: string | null
  placed_at: string
  updated_at: string
  items: OrderItem[]
}

// ─── Custom Requests ─────────────────────────────────────────────────────────

export type RequestStatus = 'open' | 'in_review' | 'sourced' | 'rejected' | 'fulfilled'

export interface CustomRequest {
  id: string
  user_id: string
  title: string
  description: string
  budget_min: string | null
  budget_max: string | null
  currency: string
  status: RequestStatus
  attachments: string[] | null
  admin_notes: string | null
  created_at: string
  updated_at: string
}

// ─── Pagination ──────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  pages: number
}

// ─── Filters ─────────────────────────────────────────────────────────────────

export interface ProductFilters {
  brand_id?: string
  category_id?: string
  min_price?: string
  max_price?: string
  search?: string
  sort_by?: 'newest' | 'price_asc' | 'price_desc'
  page?: number
  page_size?: number
}
