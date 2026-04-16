import { useParams, Link } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { ordersApi } from '../api/orders'
import { OrderStatusBadge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Skeleton } from '../components/ui/Skeleton'

export function OrderDetail() {
  const { id } = useParams<{ id: string }>()
  const queryClient = useQueryClient()

  const { data: order, isLoading } = useQuery({
    queryKey: ['order', id],
    queryFn: () => ordersApi.getById(id!),
    enabled: !!id,
  })

  const cancel = useMutation({
    mutationFn: () => ordersApi.cancel(id!),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', id] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
    },
  })

  if (isLoading) return (
    <div className="max-w-3xl mx-auto px-6 py-16 space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  )

  if (!order) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="font-display text-2xl text-luxury-muted">Order not found</p>
    </div>
  )

  const addr = order.shipping_address

  return (
    <div className="max-w-3xl mx-auto px-6 py-16 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between mb-10">
        <div>
          <Link to="/orders" className="text-[10px] tracking-widest uppercase text-luxury-muted hover:text-luxury-cream transition-colors">
            ← Orders
          </Link>
          <h1 className="font-display text-3xl font-light text-luxury-cream mt-2">
            Order #{order.id.slice(-8).toUpperCase()}
          </h1>
          <p className="text-xs text-luxury-muted font-light mt-1">
            Placed {new Date(order.placed_at).toLocaleDateString('en-US', {
              year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Items */}
      <section className="border border-luxury-border mb-6">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted px-5 py-3 border-b border-luxury-border">
          Items
        </p>
        {order.items.map((item) => (
          <div key={item.id} className="flex justify-between items-center px-5 py-4 border-b border-luxury-border last:border-b-0">
            <div>
              <p className="text-sm font-light text-luxury-cream">
                {item.product_snapshot.name}
              </p>
              {item.product_snapshot.sku && (
                <p className="text-[10px] tracking-wider text-luxury-muted mt-0.5">
                  SKU: {item.product_snapshot.sku}
                </p>
              )}
              <p className="text-xs text-luxury-muted font-light mt-0.5">
                Qty: {item.quantity}
              </p>
            </div>
            <p className="text-sm text-luxury-gold font-light">
              {(parseFloat(item.unit_price) * item.quantity).toLocaleString('en-US', {
                style: 'currency', currency: order.currency,
              })}
            </p>
          </div>
        ))}
        <div className="flex justify-between items-center px-5 py-4 bg-luxury-surface">
          <span className="text-xs tracking-widest uppercase text-luxury-muted">Total</span>
          <span className="font-display text-xl font-light text-luxury-cream">
            {parseFloat(order.total_amount).toLocaleString('en-US', {
              style: 'currency', currency: order.currency,
            })}
          </span>
        </div>
      </section>

      {/* Shipping */}
      <section className="border border-luxury-border mb-6 px-5 py-4">
        <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-3">
          Shipping Address
        </p>
        <p className="text-sm font-light text-luxury-cream leading-relaxed">
          {addr.street}<br />
          {addr.city}, {addr.zip_code}<br />
          {addr.country}
        </p>
      </section>

      {order.notes && (
        <section className="border border-luxury-border mb-6 px-5 py-4">
          <p className="text-[10px] tracking-widest uppercase text-luxury-muted mb-3">Notes</p>
          <p className="text-sm font-light text-luxury-muted">{order.notes}</p>
        </section>
      )}

      {order.status === 'pending' && (
        <Button
          variant="danger"
          loading={cancel.isPending}
          onClick={() => cancel.mutate()}
        >
          Cancel Order
        </Button>
      )}
    </div>
  )
}
