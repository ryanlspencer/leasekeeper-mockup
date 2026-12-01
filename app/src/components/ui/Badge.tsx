import type { ReactNode } from 'react'

export type Tone = 'neutral' | 'amber' | 'blue' | 'sage'

const toneClasses: Record<Tone, string> = {
  neutral: 'bg-[#ECE9DF] text-muted',
  amber: 'bg-amber-bg text-amber',
  blue: 'bg-blue-bg text-blue',
  sage: 'bg-sage-bg text-sage',
}

export function Badge({ tone = 'neutral', icon, children }: { tone?: Tone; icon?: ReactNode; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold font-mono uppercase tracking-wide ${toneClasses[tone]}`}>
      {icon}
      {children}
    </span>
  )
}
