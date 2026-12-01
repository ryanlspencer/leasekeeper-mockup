import type { ReactNode } from 'react'

export interface TimelineItem {
  id: string
  date: string
  title: ReactNode
  detail?: ReactNode
  tone?: 'ink' | 'amber' | 'sage'
}

export function Timeline({ items }: { items: TimelineItem[] }) {
  return (
    <ol className="relative flex flex-col gap-5 pl-5">
      <div className="absolute left-[5px] top-1 bottom-1 w-px bg-line" />
      {items.map((item) => (
        <li key={item.id} className="relative">
          <span
            className={`absolute -left-5 top-1 h-2.5 w-2.5 rounded-full border-2 border-surface ${
              item.tone === 'amber' ? 'bg-amber' : item.tone === 'sage' ? 'bg-sage' : 'bg-forest'
            }`}
          />
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-xs text-muted">{item.date}</span>
            <span className="font-medium text-ink">{item.title}</span>
          </div>
          {item.detail && <div className="mt-0.5 text-sm text-muted">{item.detail}</div>}
        </li>
      ))}
    </ol>
  )
}
