import { apiClient } from './client'
import type { Brand, PaginatedResponse } from '../types'

export const brandsApi = {
  list: (page = 1, page_size = 50) =>
    apiClient
      .get<PaginatedResponse<Brand>>('/brands', { params: { page, page_size } })
      .then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<Brand>(`/brands/${id}`).then((r) => r.data),
}
