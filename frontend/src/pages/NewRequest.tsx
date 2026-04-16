import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { requestsApi } from '../api/requests'
import { Input, Textarea } from '../components/ui/Input'
import { Button } from '../components/ui/Button'

export function NewRequest() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [form, setForm] = useState({
    title: '',
    description: '',
    budget_min: '',
    budget_max: '',
    currency: 'USD',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})

  const create = useMutation({
    mutationFn: () =>
      requestsApi.create({
        title: form.title,
        description: form.description,
        budget_min: form.budget_min ? parseFloat(form.budget_min) : undefined,
        budget_max: form.budget_max ? parseFloat(form.budget_max) : undefined,
        currency: form.currency,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['requests'] })
      navigate('/requests')
    },
  })

  const set = (key: string, val: string) => setForm((f) => ({ ...f, [key]: val }))

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.title.trim()) e.title = 'Required'
    if (!form.description.trim()) e.description = 'Required'
    if (form.budget_min && form.budget_max && parseFloat(form.budget_min) > parseFloat(form.budget_max)) {
      e.budget_max = 'Must be ≥ minimum'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validate()) create.mutate()
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-16 animate-fade-in">
      <Link to="/requests" className="text-[10px] tracking-widest uppercase text-luxury-muted hover:text-luxury-cream transition-colors">
        ← My Requests
      </Link>

      <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mt-6 mb-3">Bespoke</p>
      <h1 className="section-title mb-2">Custom Request</h1>
      <p className="text-luxury-muted text-sm font-light mb-10 leading-relaxed">
        Describe the item you're looking for and we'll source it for you.
      </p>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Input
          label="Item Title *"
          value={form.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Hermès Birkin 25 in Noir Togo"
          error={errors.title}
        />

        <Textarea
          label="Description *"
          value={form.description}
          onChange={(e) => set('description', e.target.value)}
          rows={4}
          placeholder="Describe the item, colorway, size, condition (new/pre-owned), and any other details…"
          error={errors.description}
        />

        <div className="space-y-3">
          <p className="text-[10px] tracking-widest uppercase text-luxury-muted">
            Budget Range (optional)
          </p>
          <div className="flex gap-3 items-start">
            <div className="flex-1">
              <Input
                placeholder="Min"
                type="number"
                min={0}
                value={form.budget_min}
                onChange={(e) => set('budget_min', e.target.value)}
              />
            </div>
            <span className="text-luxury-muted pt-3">—</span>
            <div className="flex-1">
              <Input
                placeholder="Max"
                type="number"
                min={0}
                value={form.budget_max}
                onChange={(e) => set('budget_max', e.target.value)}
                error={errors.budget_max}
              />
            </div>
            <div className="w-24">
              <select
                value={form.currency}
                onChange={(e) => set('currency', e.target.value)}
                className="input-luxury bg-luxury-surface"
              >
                {['USD', 'EUR', 'GBP', 'RUB'].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {create.isError && (
          <p className="text-xs text-luxury-error">Failed to submit. Please try again.</p>
        )}

        <div className="flex gap-4 pt-2">
          <Button type="submit" variant="gold" loading={create.isPending}>
            Submit Request
          </Button>
          <Button type="button" variant="ghost" onClick={() => navigate('/requests')}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
