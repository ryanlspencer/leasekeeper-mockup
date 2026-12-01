import type { ReactNode } from 'react'
import { Card } from './Card'

export function Stat({
  label,
  value,
  detail,
  tone = 'ink',
}: {
  label: string
  value: ReactNode
  detail?: ReactNode
  tone?: 'ink' | 'amber' | 'sage'
}) {
  const toneClass = tone === 'amber' ? 'text-amber' : tone === 'sage' ? 'text-sage' : 'text-ink'
  return (
    <Card className="flex flex-col gap-1 p-4">
      <span className="font-mono text-xs uppercase tracking-wide text-muted">{label}</span>
      <span className={`font-display text-2xl font-semibold tabular-nums ${toneClass}`}>{value}</span>
      {detail && <span className="text-xs text-muted">{detail}</span>}
    </Card>
  )
}
