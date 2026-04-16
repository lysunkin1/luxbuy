import { apiClient } from './client'
import type { Order, PaginatedResponse, ShippingAddress } from '../types'

export const ordersApi = {
  list: (page = 1, page_size = 20) =>
    apiClient
      .get<PaginatedResponse<Order>>('/orders', { params: { page, page_size } })
      .then((r) => r.data),

  getById: (id: string) =>
    apiClient.get<Order>(`/orders/${id}`).then((r) => r.data),

  place: (shipping_address: ShippingAddress, notes?: string) =>
    apiClient
      .post<Order>('/orders', { shipping_address, notes })
      .then((r) => r.data),

  cancel: (id: string) =>
    apiClient.post<Order>(`/orders/${id}/cancel`).then((r) => r.data),
}
