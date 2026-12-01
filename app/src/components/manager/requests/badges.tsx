import { Building2, User, AlertTriangle, Flame, Clock, Circle, Wrench, CheckCircle2 } from 'lucide-react'
import { Badge } from '../../ui'
import type { Tone } from '../../ui'
import type { MaintenanceCategory, RequestDecision, RequestStatus, VendorTrade } from '../../../types'

/** Maps a maintenance category to the vendor trade that services it. */
export const CATEGORY_TO_TRADE: Record<MaintenanceCategory, VendorTrade> = {
  HVAC: 'HVAC',
  Plumbing: 'Plumbing',
  Electrical: 'Electrical',
  Roofing: 'Roofing',
  Landscaping: 'Landscaping & snow',
  General: 'General',
}

/** The order requests move through the pipeline, used to compute "next" status for Approve. */
export const STATUS_ORDER: RequestStatus[] = ['New', 'Needs decision', 'Assigned', 'Waiting on tenant', 'Done']

export function nextStatus(status: RequestStatus): RequestStatus {
  const idx = STATUS_ORDER.indexOf(status)
  if (idx === -1 || idx === STATUS_ORDER.length - 1) return status
  return STATUS_ORDER[idx + 1]
}

export function DecisionBadge({ decision }: { decision: RequestDecision }) {
  if (decision === 'Landlord') {
    return (
      <Badge tone="blue" icon={<Building2 size={12} />}>
        Landlord
      </Badge>
    )
  }
  if (decision === 'Tenant') {
    return (
      <Badge tone="sage" icon={<User size={12} />}>
        Tenant
      </Badge>
    )
  }
  return (
    <Badge tone="amber" icon={<AlertTriangle size={12} />}>
      Needs review
    </Badge>
  )
}

export function UrgencyBadge({ urgency }: { urgency: 'Low' | 'Medium' | 'High' }) {
  if (urgency === 'High') {
    return (
      <Badge tone="amber" icon={<Flame size={12} />}>
        High
      </Badge>
    )
  }
  if (urgency === 'Medium') {
    return (
      <Badge tone="neutral" icon={<Clock size={12} />}>
        Medium
      </Badge>
    )
  }
  return (
    <Badge tone="neutral" icon={<Circle size={12} />}>
      Low
    </Badge>
  )
}

const STATUS_TONE: Record<RequestStatus, Tone> = {
  New: 'neutral',
  'Needs decision': 'amber',
  Assigned: 'blue',
  'Waiting on tenant': 'amber',
  Done: 'sage',
}

const STATUS_ICON: Record<RequestStatus, typeof Circle> = {
  New: Circle,
  'Needs decision': AlertTriangle,
  Assigned: Wrench,
  'Waiting on tenant': Clock,
  Done: CheckCircle2,
}

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const Icon = STATUS_ICON[status]
  return (
    <Badge tone={STATUS_TONE[status]} icon={<Icon size={12} />}>
      {status}
    </Badge>
  )
}

/** A short, plain-English reason for the lease-check decision, for display under the clause quote. */
export function decisionReason(decision: RequestDecision, category: MaintenanceCategory): string {
  if (decision === 'Landlord') {
    return `Per the lease, ${category.toLowerCase()} repairs of this kind are the landlord's responsibility.`
  }
  if (decision === 'Tenant') {
    return `Per the lease, ${category.toLowerCase()} repairs of this kind fall to the tenant.`
  }
  return 'The lease does not clearly address this category — a manager should review the full lease text before deciding.'
}
