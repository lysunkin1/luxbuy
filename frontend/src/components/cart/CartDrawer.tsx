import { AnimatePresence, motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { useUIStore } from '../../store/uiStore'
import { useAuthStore } from '../../store/authStore'
import { cartApi } from '../../api/cart'
import { CartItem } from './CartItem'
import { Button } from '../ui/Button'

export function CartDrawer() {
  const { isCartOpen, closeCart } = useUIStore()
  const { isAuthenticated } = useAuthStore()
  const navigate = useNavigate()

  const { data: cart, isLoading } = useQuery({
    queryKey: ['cart'],
    queryFn: cartApi.get,
    enabled: isAuthenticated(),
  })

  const total = cart?.items.reduce(
    (sum, item) => sum + parseFloat(item.unit_price) * item.quantity,
    0,
  ) ?? 0

  const currency = cart?.items[0]?.product.currency ?? 'USD'

  const handleCheckout = () => {
    closeCart()
    navigate('/cart')
  }

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/60 z-50"
            onClick={closeCart}
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35 }}
            className="fixed top-0 right-0 h-full w-full max-w-sm bg-luxury-surface z-50 flex flex-col border-l border-luxury-border"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-luxury-border">
              <p className="text-xs tracking-luxury uppercase text-luxury-cream">
                Cart
                {cart && cart.items.length > 0 && (
                  <span className="ml-2 text-luxury-muted">
                    ({cart.items.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                )}
              </p>
              <button
                onClick={closeCart}
                className="text-luxury-muted hover:text-luxury-cream transition-colors text-lg"
                aria-label="Close cart"
              >
                ✕
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto px-6">
              {isLoading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="w-6 h-6 border border-luxury-gold border-t-transparent rounded-full animate-spin" />
                </div>
              ) : !cart || cart.items.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <p className="font-display text-2xl font-light text-luxury-muted">Your cart is empty</p>
                  <button
                    onClick={closeCart}
                    className="text-luxury-gold text-xs tracking-widest uppercase hover:text-luxury-gold-light transition-colors mt-2"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <div>
                  {cart.items.map((item) => (
                    <CartItem key={item.id} item={item} />
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            {cart && cart.items.length > 0 && (
              <div className="px-6 py-5 border-t border-luxury-border space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs tracking-widest uppercase text-luxury-muted">Total</span>
                  <span className="font-display text-xl font-light text-luxury-cream">
                    {total.toLocaleString('en-US', { style: 'currency', currency })}
                  </span>
                </div>
                <Button variant="gold" fullWidth onClick={handleCheckout}>
                  Proceed to Checkout
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
