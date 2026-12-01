import { FileText } from 'lucide-react'
import type { ClauseRef } from '../../types'

export function ClauseChip({ clause, onClick }: { clause: ClauseRef; onClick?: () => void }) {
  const interactive = Boolean(onClick)
  const Tag = interactive ? 'button' : 'span'
  return (
    <Tag
      onClick={onClick}
      title={clause.text}
      className={`inline-flex items-center gap-1 rounded-full border border-line bg-clause px-2.5 py-1 font-mono text-xs font-semibold text-ink ${
        interactive ? 'cursor-pointer hover:border-forest-2' : ''
      }`}
    >
      <FileText size={12} />
      {clause.section}
    </Tag>
  )
}
