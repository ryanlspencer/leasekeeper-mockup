import type { HTMLAttributes } from 'react'

export function Card({ className = '', ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={`bg-surface border border-line rounded-card shadow-soft ${className}`} {...rest} />
}
