import type { ReactNode } from 'react'
import { CheckCircle2, HelpCircle, Building2, User } from 'lucide-react'
import { Card, ClauseChip } from '../ui'
import type { ClauseRef, RequestDecision } from '../../types'

const DECISION_COPY: Record<RequestDecision, { label: string; icon: ReactNode; tone: string }> = {
  Landlord: {
    label: 'Your lease says the landlord handles this one.',
    icon: <Building2 size={18} />,
    tone: 'bg-sage-bg text-sage',
  },
  Tenant: {
    label: 'Your lease says this one is on you.',
    icon: <User size={18} />,
    tone: 'bg-blue-bg text-blue',
  },
  'Needs review': {
    label: "This needs a manager's review.",
    icon: <HelpCircle size={18} />,
    tone: 'bg-amber-bg text-amber',
  },
}

export function InstantAnswer({ decision, clause }: { decision: RequestDecision; clause: ClauseRef }) {
  const copy = DECISION_COPY[decision]
  return (
    <Card className="flex flex-col gap-3 p-4">
      <div className="flex items-start gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-control ${copy.tone}`}>
          {copy.icon}
        </span>
        <p className="font-display text-lg font-semibold leading-snug text-ink">{copy.label}</p>
      </div>
      <div className="flex items-start gap-2 rounded-control bg-paper p-3">
        <ClauseChip clause={clause} />
        <p className="text-sm text-muted">{clause.text}</p>
      </div>
    </Card>
  )
}

export function WhatsNext({ items }: { items: string[] }) {
  return (
    <Card className="flex flex-col gap-2.5 p-4">
      <h3 className="font-mono text-xs font-semibold uppercase tracking-wide text-muted">What happens next</h3>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-ink">
            <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-sage" />
            {item}
          </li>
        ))}
      </ul>
    </Card>
  )
}
