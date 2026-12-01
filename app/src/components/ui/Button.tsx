import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'inverse'
type Size = 'sm' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
}

const variantClasses: Record<Variant, string> = {
  primary: 'bg-forest text-cream hover:bg-forest-2 border border-forest',
  secondary: 'bg-surface text-ink border border-line hover:border-forest-2',
  ghost: 'bg-transparent text-ink hover:bg-paper border border-transparent',
  danger: 'bg-surface text-amber border border-amber/40 hover:bg-amber-bg',
  // For use on dark (forest) backgrounds, where `primary` would blend in.
  inverse: 'bg-cream text-forest hover:bg-cream/90 border border-cream',
}

const sizeClasses: Record<Size, string> = {
  sm: 'h-9 px-3 text-sm gap-1.5',
  md: 'h-11 px-4 text-sm gap-2',
}

export function Button({ variant = 'primary', size = 'md', icon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center rounded-control font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
