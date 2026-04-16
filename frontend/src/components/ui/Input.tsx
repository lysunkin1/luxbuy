import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs tracking-widest uppercase text-luxury-muted font-light">
          {label}
        </label>
      )}
      <input
        className={[
          'input-luxury',
          error ? 'border-luxury-error focus:border-luxury-error' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {error && (
        <p className="text-xs text-luxury-error font-light">{error}</p>
      )}
    </div>
  )
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function Textarea({ label, error, className = '', ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs tracking-widest uppercase text-luxury-muted font-light">
          {label}
        </label>
      )}
      <textarea
        className={[
          'input-luxury resize-none',
          error ? 'border-luxury-error' : '',
          className,
        ].join(' ')}
        {...props}
      />
      {error && <p className="text-xs text-luxury-error font-light">{error}</p>}
    </div>
  )
}
