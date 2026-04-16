import { apiClient } from './client'
import type { Category } from '../types'

export const categoriesApi = {
  list: () => apiClient.get<Category[]>('/categories').then((r) => r.data),
  getById: (id: string) =>
    apiClient.get<Category>(`/categories/${id}`).then((r) => r.data),
}
