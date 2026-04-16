import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserRead } from '../types'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  user: UserRead | null
  setTokens: (access: string, refresh: string) => void
  setUser: (user: UserRead) => void
  logout: () => void
  isAuthenticated: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      setTokens: (access, refresh) =>
        set({ accessToken: access, refreshToken: refresh }),
      setUser: (user) => set({ user }),
      logout: () => set({ accessToken: null, refreshToken: null, user: null }),
      isAuthenticated: () => get().accessToken !== null,
    }),
    {
      name: 'luxbuy-auth',
    },
  ),
)
