import { apiClient } from './client'
import type { CustomRequest, PaginatedResponse } from '../types'

interface CreateRequestData {
  title: string
  description: string
  budget_min?: number
  budget_max?: number
  currency?: string
  attachments?: string[]
}

export const requestsApi = {
  list: (page = 1, page_size = 20) =>
    apiClient
      .get<PaginatedResponse<CustomRequest>>('/requests', { params: { page, page_size } })
      .then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<CustomRequest>(`/requests/${id}`).then((r) => r.data),

  create: (data: CreateRequestData) =>
    apiClient.post<CustomRequest>('/requests', data).then((r) => r.data),

  delete: (id: string) => apiClient.delete(`/requests/${id}`),
}
