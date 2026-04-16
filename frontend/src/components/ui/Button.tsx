import React from 'react'

type Variant = 'gold' | 'outline' | 'ghost' | 'danger'
type Size = 'sm' | 'md' | 'lg'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  loading?: boolean
  fullWidth?: boolean
}

const variants: Record<Variant, string> = {
  gold: 'bg-luxury-gold text-luxury-black hover:bg-luxury-gold-light active:bg-luxury-gold-dark font-medium',
  outline: 'border border-luxury-gold text-luxury-gold hover:bg-luxury-gold hover:text-luxury-black',
  ghost: 'text-luxury-muted hover:text-luxury-cream hover:bg-luxury-surface',
  danger: 'border border-luxury-error text-luxury-error hover:bg-luxury-error hover:text-white',
}

const sizes: Record<Size, string> = {
  sm: 'px-4 py-2 text-xs tracking-widest',
  md: 'px-6 py-3 text-xs tracking-widest',
  lg: 'px-10 py-4 text-sm tracking-luxury',
}

export function Button({
  variant = 'gold',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        'inline-flex items-center justify-center gap-2 uppercase tracking-widest',
        'transition-all duration-200 focus:outline-none focus:ring-1 focus:ring-luxury-gold',
        'disabled:opacity-40 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  )
}
