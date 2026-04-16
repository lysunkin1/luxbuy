import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export function Login() {
  const navigate = useNavigate()
  const { setTokens, setUser } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const login = useMutation({
    mutationFn: () => authApi.login({ email, password }),
    onSuccess: async (tokens) => {
      setTokens(tokens.access_token, tokens.refresh_token)
      const user = await authApi.me()
      setUser(user)
      navigate('/')
    },
    onError: () => setError('Invalid email or password'),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Please fill in all fields'); return }
    login.mutate()
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-4xl font-light tracking-luxury text-luxury-gold">
            LUXBUY
          </Link>
          <div className="gold-divider my-6 max-w-xs mx-auto" />
          <p className="text-luxury-muted text-xs tracking-widest uppercase">Sign In</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
          />

          {error && <p className="text-xs text-luxury-error">{error}</p>}

          <Button type="submit" variant="gold" fullWidth loading={login.isPending} size="lg">
            Sign In
          </Button>
        </form>

        <p className="text-center text-luxury-muted text-xs tracking-wider mt-8 font-light">
          Don't have an account?{' '}
          <Link to="/register" className="text-luxury-gold hover:text-luxury-gold-light transition-colors">
            Register
          </Link>
        </p>
      </div>
    </div>
  )
}
