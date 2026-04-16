import React from 'react'

type BadgeVariant = 'gold' | 'muted' | 'success' | 'error' | 'info'

const variantClasses: Record<BadgeVariant, string> = {
  gold: 'border-luxury-gold/50 text-luxury-gold',
  muted: 'border-luxury-border text-luxury-muted',
  success: 'border-green-800 text-green-400',
  error: 'border-red-900 text-red-400',
  info: 'border-blue-900 text-blue-400',
}

interface BadgeProps {
  variant?: BadgeVariant
  children: React.ReactNode
  className?: string
}

export function Badge({ variant = 'muted', children, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 text-[10px] tracking-widest uppercase',
        'border font-light',
        variantClasses[variant],
        className,
      ].join(' ')}
    >
      {children}
    </span>
  )
}

export function OrderStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    pending: 'gold',
    confirmed: 'info',
    paid: 'info',
    shipped: 'info',
    delivered: 'success',
    cancelled: 'error',
  }
  return <Badge variant={map[status] ?? 'muted'}>{status}</Badge>
}

export function RequestStatusBadge({ status }: { status: string }) {
  const map: Record<string, BadgeVariant> = {
    open: 'gold',
    in_review: 'info',
    sourced: 'success',
    rejected: 'error',
    fulfilled: 'success',
  }
  return <Badge variant={map[status] ?? 'muted'}>{status.replace('_', ' ')}</Badge>
}
