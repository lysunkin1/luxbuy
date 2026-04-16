import { apiClient } from './client'
import type { Cart } from '../types'

export const cartApi = {
  get: () => apiClient.get<Cart>('/cart').then((r) => r.data),

  addItem: (product_id: string, quantity = 1) =>
    apiClient.post<Cart>('/cart/items', { product_id, quantity }).then((r) => r.data),

  updateItem: (item_id: string, quantity: number) =>
    apiClient.patch<Cart>(`/cart/items/${item_id}`, { quantity }).then((r) => r.data),

  removeItem: (item_id: string) =>
    apiClient.delete<Cart>(`/cart/items/${item_id}`).then((r) => r.data),

  clear: () => apiClient.delete('/cart'),
}
