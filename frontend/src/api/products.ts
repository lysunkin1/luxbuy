import { apiClient } from './client'
import type { PaginatedResponse, Product, ProductFilters } from '../types'

export const productsApi = {
  list: (filters: ProductFilters = {}) =>
    apiClient
      .get<PaginatedResponse<Product>>('/products', { params: filters })
      .then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<Product>(`/products/${id}`).then((r) => r.data),
}
