import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { requestsApi } from '../api/requests'
import { RequestStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'

export function Requests() {
  const queryClient = useQueryClient()

  const { data, isLoading } = useQuery({
    queryKey: ['requests'],
    queryFn: () => requestsApi.list(1, 50),
  })

  const deleteReq = useMutation({
    mutationFn: requestsApi.delete,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['requests'] }),
  })

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 animate-fade-in">
      <div className="flex items-end justify-between mb-12">
        <div>
          <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">Bespoke</p>
          <h1 className="section-title">Custom Requests</h1>
        </div>
        <Link to="/requests/new">
          <Button variant="gold" size="sm">New Request</Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="text-center py-24">
          <p className="font-display text-3xl font-light text-luxury-muted mb-6">No requests yet</p>
          <p className="text-luxury-muted text-sm font-light mb-8">
            Can't find what you're looking for? Submit a custom request.
          </p>
          <Link to="/requests/new">
            <Button variant="gold">Submit First Request</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {data.items.map((req) => (
            <div key={req.id} className="border border-luxury-border p-5 hover:border-luxury-gold/30 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-1">
                    <p className="text-sm font-light text-luxury-cream">{req.title}</p>
                    <RequestStatusBadge status={req.status} />
                  </div>
                  <p className="text-xs text-luxury-muted font-light line-clamp-2 mb-2">
                    {req.description}
                  </p>
                  <div className="flex items-center gap-4 text-[10px] tracking-wider text-luxury-muted uppercase">
                    {(req.budget_min || req.budget_max) && (
                      <span>
                        Budget: {req.budget_min && `${req.currency} ${req.budget_min}`}
                        {req.budget_min && req.budget_max && ' – '}
                        {req.budget_max && `${req.currency} ${req.budget_max}`}
                      </span>
                    )}
                    <span>{new Date(req.created_at).toLocaleDateString('en-US')}</span>
                  </div>
                  {req.admin_notes && (
                    <div className="mt-3 pl-3 border-l border-luxury-gold/30">
                      <p className="text-[10px] tracking-widest uppercase text-luxury-gold mb-1">Admin Note</p>
                      <p className="text-xs text-luxury-muted font-light">{req.admin_notes}</p>
                    </div>
                  )}
                </div>
                {req.status === 'open' && (
                  <button
                    onClick={() => deleteReq.mutate(req.id)}
                    className="text-luxury-border hover:text-luxury-error transition-colors text-xs flex-shrink-0"
                    aria-label="Delete request"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
