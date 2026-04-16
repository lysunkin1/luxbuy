import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { ordersApi } from '../api/orders'
import { OrderStatusBadge } from '../components/ui/Badge'
import { Skeleton } from '../components/ui/Skeleton'

export function Orders() {
  const { data, isLoading } = useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.list(1, 50),
  })

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 animate-fade-in">
      <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">Account</p>
      <h1 className="section-title mb-12">My Orders</h1>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="text-center py-24">
          <p className="font-display text-3xl font-light text-luxury-muted mb-6">No orders yet</p>
          <Link to="/catalog" className="text-luxury-gold text-xs tracking-widest uppercase hover:text-luxury-gold-light transition-colors">
            Start Shopping →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {data.items.map((order) => (
            <Link
              key={order.id}
              to={`/orders/${order.id}`}
              className="block border border-luxury-border p-5 hover:border-luxury-gold/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-light text-luxury-cream group-hover:text-luxury-gold transition-colors">
                    Order #{order.id.slice(-8).toUpperCase()}
                  </p>
                  <p className="text-[10px] tracking-wider text-luxury-muted">
                    {new Date(order.placed_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'long', day: 'numeric',
                    })}
                    {' · '}
                    {order.items.length} {order.items.length === 1 ? 'item' : 'items'}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <OrderStatusBadge status={order.status} />
                  <span className="font-display text-lg font-light text-luxury-cream">
                    {parseFloat(order.total_amount).toLocaleString('en-US', {
                      style: 'currency', currency: order.currency,
                    })}
                  </span>
                  <span className="text-luxury-muted group-hover:text-luxury-cream transition-colors text-sm">→</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
