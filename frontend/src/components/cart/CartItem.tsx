import { useMutation, useQueryClient } from '@tanstack/react-query'
import { cartApi } from '../../api/cart'
import type { CartItem as CartItemType } from '../../types'

interface CartItemProps {
  item: CartItemType
}

export function CartItem({ item }: CartItemProps) {
  const queryClient = useQueryClient()

  const updateQty = useMutation({
    mutationFn: (qty: number) => cartApi.updateItem(item.id, qty),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const remove = useMutation({
    mutationFn: () => cartApi.removeItem(item.id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['cart'] }),
  })

  const price = parseFloat(item.unit_price)
  const image = item.product.images?.[0]

  return (
    <div className="flex gap-3 py-4 border-b border-luxury-border">
      {/* Image */}
      <div className="w-16 h-20 bg-luxury-surface flex-shrink-0 overflow-hidden">
        {image ? (
          <img src={image} alt={item.product.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="font-display text-xl text-luxury-border">
              {item.product.brand.name[0]}
            </span>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="flex-1 flex flex-col justify-between min-w-0">
        <div>
          <p className="text-[10px] tracking-widest uppercase text-luxury-muted">
            {item.product.brand.name}
          </p>
          <p className="text-sm font-light text-luxury-cream line-clamp-1 mt-0.5">
            {item.product.name}
          </p>
        </div>

        <div className="flex items-center justify-between mt-2">
          {/* Qty controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => updateQty.mutate(item.quantity - 1)}
              disabled={item.quantity <= 1 || updateQty.isPending}
              className="w-6 h-6 border border-luxury-border text-luxury-muted hover:border-luxury-gold hover:text-luxury-cream text-xs transition-colors disabled:opacity-30"
            >
              −
            </button>
            <span className="w-6 text-center text-xs text-luxury-cream">{item.quantity}</span>
            <button
              onClick={() => updateQty.mutate(item.quantity + 1)}
              disabled={updateQty.isPending}
              className="w-6 h-6 border border-luxury-border text-luxury-muted hover:border-luxury-gold hover:text-luxury-cream text-xs transition-colors disabled:opacity-30"
            >
              +
            </button>
          </div>

          {/* Price + remove */}
          <div className="flex items-center gap-3">
            <span className="text-sm text-luxury-gold font-light">
              {(price * item.quantity).toLocaleString('en-US', {
                style: 'currency',
                currency: item.product.currency,
              })}
            </span>
            <button
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
              className="text-luxury-border hover:text-luxury-error transition-colors text-xs"
              aria-label="Remove item"
            >
              ✕
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
