import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { cartApi } from '../api/cart'
import { ordersApi } from '../api/orders'
import { CartItem } from '../components/cart/CartItem'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import type { ShippingAddress } from '../types'

const EMPTY_ADDRESS: ShippingAddress = { street: '', city: '', country: '', zip_code: '' }

export function CartPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [showCheckout, setShowCheckout] = useState(false)
  const [address, setAddress] = useState<ShippingAddress>(EMPTY_ADDRESS)
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Partial<ShippingAddress>>({})

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
  })

  const placeOrder = useMutation({
    mutationFn: () => ordersApi.place(address, notes || undefined),
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['cart'] })
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      navigate(`/orders/${order.id}`)
    },
  })

  const total = cart?.items.reduce(
    (s, i) => s + parseFloat(i.unit_price) * i.quantity, 0,
  ) ?? 0
  const currency = cart?.items[0]?.product.currency ?? 'USD'

  const validate = () => {
    const e: Partial<ShippingAddress> = {}
    if (!address.street) e.street = 'Required'
    if (!address.city) e.city = 'Required'
    if (!address.country) e.country = 'Required'
    if (!address.zip_code) e.zip_code = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handlePlaceOrder = () => {
    if (validate()) placeOrder.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border border-luxury-gold border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="font-display text-4xl font-light text-luxury-muted mb-6">Your cart is empty</p>
        <Link to="/catalog">
          <Button variant="gold">Browse Catalog</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-16 animate-fade-in">
      <p className="text-[10px] tracking-luxury uppercase text-luxury-gold mb-3">Shopping</p>
      <h1 className="section-title mb-12">Your Cart</h1>

      <div className="grid lg:grid-cols-3 gap-12 items-start">
        {/* Items */}
        <div className="lg:col-span-2">
          {cart.items.map((item) => (
            <CartItem key={item.id} item={item} />
          ))}
        </div>

        {/* Summary + Checkout */}
        <div className="border border-luxury-border p-6 space-y-6">
          <p className="text-xs tracking-widest uppercase text-luxury-muted">Order Summary</p>

          <div className="space-y-3">
            {cart.items.map((item) => (
              <div key={item.id} className="flex justify-between text-xs text-luxury-muted">
                <span className="line-clamp-1 flex-1 mr-4">{item.product.name} × {item.quantity}</span>
                <span>{(parseFloat(item.unit_price) * item.quantity).toLocaleString('en-US', { style: 'currency', currency })}</span>
              </div>
            ))}
          </div>

          <div className="gold-divider" />

          <div className="flex justify-between items-center">
            <span className="text-xs tracking-widest uppercase text-luxury-muted">Total</span>
            <span className="font-display text-2xl font-light text-luxury-cream">
              {total.toLocaleString('en-US', { style: 'currency', currency })}
            </span>
          </div>

          {!showCheckout ? (
            <Button variant="gold" fullWidth onClick={() => setShowCheckout(true)}>
              Proceed to Checkout
            </Button>
          ) : (
            <div className="space-y-4">
              <p className="text-[10px] tracking-widest uppercase text-luxury-muted border-b border-luxury-border pb-2">
                Shipping Address
              </p>
              <Input
                label="Street"
                value={address.street}
                onChange={(e) => setAddress((a) => ({ ...a, street: e.target.value }))}
                error={errors.street}
                placeholder="123 Main St"
              />
              <Input
                label="City"
                value={address.city}
                onChange={(e) => setAddress((a) => ({ ...a, city: e.target.value }))}
                error={errors.city}
                placeholder="Paris"
              />
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Country"
                  value={address.country}
                  onChange={(e) => setAddress((a) => ({ ...a, country: e.target.value }))}
                  error={errors.country}
                  placeholder="France"
                />
                <Input
                  label="ZIP"
                  value={address.zip_code}
                  onChange={(e) => setAddress((a) => ({ ...a, zip_code: e.target.value }))}
                  error={errors.zip_code}
                  placeholder="75001"
                />
              </div>
              <div>
                <label className="text-xs tracking-widest uppercase text-luxury-muted">
                  Notes (optional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="input-luxury mt-1.5 resize-none"
                  placeholder="Any special instructions…"
                />
              </div>
              <Button
                variant="gold"
                fullWidth
                loading={placeOrder.isPending}
                onClick={handlePlaceOrder}
              >
                Place Order
              </Button>
              {placeOrder.isError && (
                <p className="text-xs text-luxury-error text-center">
                  Failed to place order. Please try again.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
