import { apiClient } from './client'
import type { LoginRequest, RegisterRequest, TokenResponse, UserRead } from '../types'

export const authApi = {
  register: (data: RegisterRequest) =>
    apiClient.post<UserRead>('/auth/register', data).then((r) => r.data),

  login: (data: LoginRequest) =>
    apiClient.post<TokenResponse>('/auth/login', data).then((r) => r.data),

  logout: () => apiClient.post('/auth/logout'),

  me: () => apiClient.get<UserRead>('/auth/me').then((r) => r.data),

  updateMe: (data: Partial<{ full_name: string; phone: string }>) =>
    apiClient.patch<UserRead>('/auth/me', data).then((r) => r.data),

  changePassword: (data: { current_password: string; new_password: string }) =>
    apiClient.patch('/auth/me/password', data),
}
