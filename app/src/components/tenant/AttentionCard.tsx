import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Card } from '../ui'

type Tone = 'amber' | 'blue' | 'sage'

const toneClasses: Record<Tone, string> = {
  amber: 'bg-amber-bg text-amber',
  blue: 'bg-blue-bg text-blue',
  sage: 'bg-sage-bg text-sage',
}

export function AttentionCard({
  icon,
  tone = 'amber',
  title,
  description,
  to,
  ctaLabel,
}: {
  icon: ReactNode
  tone?: Tone
  title: string
  description: string
  to?: string
  ctaLabel?: string
}) {
  const content = (
    <Card className="flex items-start gap-3 p-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${toneClasses[tone]}`}>
        {icon}
      </span>
      <div className="flex-1 min-w-0">
        <h3 className="font-display text-base font-semibold leading-snug text-ink">{title}</h3>
        <p className="mt-0.5 text-sm text-muted">{description}</p>
        {to && (
          <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-forest">
            {ctaLabel ?? 'View'} <ChevronRight size={15} />
          </span>
        )}
      </div>
    </Card>
  )

  if (to) {
    return (
      <Link to={to} className="block min-h-[44px]">
        {content}
      </Link>
    )
  }
  return content
}
