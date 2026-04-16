import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { authApi } from '../api/auth'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', full_name: '', password: '', phone: '' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [apiError, setApiError] = useState('')

  const register = useMutation({
    mutationFn: () => authApi.register({
      email: form.email,
      full_name: form.full_name,
      password: form.password,
      phone: form.phone || undefined,
    }),
    onSuccess: () => navigate('/login'),
    onError: (err: any) => {
      setApiError(err?.response?.data?.detail ?? 'Registration failed. Please try again.')
    },
  })

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.email) e.email = 'Required'
    if (!form.full_name) e.full_name = 'Required'
    if (!form.password || form.password.length < 8) e.password = 'Minimum 8 characters'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setApiError('')
    if (validate()) register.mutate()
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-10">
          <Link to="/" className="font-display text-4xl font-light tracking-luxury text-luxury-gold">
            LUXBUY
          </Link>
          <div className="gold-divider my-6 max-w-xs mx-auto" />
          <p className="text-luxury-muted text-xs tracking-widest uppercase">Create Account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Full Name *"
            value={form.full_name}
            onChange={(e) => set('full_name', e.target.value)}
            placeholder="Jean-Pierre Dupont"
            error={errors.full_name}
          />
          <Input
            label="Email *"
            type="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            placeholder="you@example.com"
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Password *"
            type="password"
            value={form.password}
            onChange={(e) => set('password', e.target.value)}
            placeholder="Minimum 8 characters"
            error={errors.password}
            autoComplete="new-password"
          />
          <Input
            label="Phone (optional)"
            type="tel"
            value={form.phone}
            onChange={(e) => set('phone', e.target.value)}
            placeholder="+33 1 23 45 67 89"
          />

          {apiError && <p className="text-xs text-luxury-error">{apiError}</p>}

          <Button type="submit" variant="gold" fullWidth loading={register.isPending} size="lg">
            Create Account
          </Button>
        </form>

        <p className="text-center text-luxury-muted text-xs tracking-wider mt-8 font-light">
          Already have an account?{' '}
          <Link to="/login" className="text-luxury-gold hover:text-luxury-gold-light transition-colors">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
}
