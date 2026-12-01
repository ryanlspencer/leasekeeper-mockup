import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ShieldAlert, FileCheck2, Wrench, CalendarClock, Sparkles, CheckCircle2 } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenants, MANAGER_NAME } from '../../data'
import { Badge, Button, Card, ClauseChip, EmptyState, Stat, Timeline } from '../../components/ui'
import type { Tone, TimelineItem } from '../../components/ui'
import { DEMO_DATE, daysFromDemo, formatShortDate, formatWithRelativeDays, isOverdue } from '../../lib/dates'
import type { ClauseRef, Obligation } from '../../types'
import { tenantDisplayById } from '../../components/manager/leases/leaseDisplay'

interface QueueItem {
  id: string
  tone: 'amber' | 'blue' | 'sage'
  icon: typeof ShieldAlert
  title: string
  clause: ClauseRef
  badge: { label: string; tone: Tone }
  sortDays: number
  action: { label: string; onClick: () => void }
}

const TONE_BG: Record<QueueItem['tone'], string> = {
  amber: 'bg-amber-bg text-amber',
  blue: 'bg-blue-bg text-blue',
  sage: 'bg-sage-bg text-sage',
}

const FLAGGABLE_OTHER_TYPES: Obligation['type'][] = ['CAM statement', 'Maintenance service', 'Rent increase']

export default function Today() {
  const navigate = useNavigate()
  const { obligations, maintenanceRequests, leases, sendReminder, confirmObligation } = useAppState()

  const queue = useMemo<QueueItem[]>(() => {
    const items: QueueItem[] = []

    for (const o of obligations) {
      if (o.type !== 'Insurance' || o.status === 'Proof uploaded' || o.status === 'Closed') continue
      const days = daysFromDemo(o.dueDate)
      if (days > 14) continue
      const tenant = tenantDisplayById(o.tenantId)
      items.push({
        id: `${o.id}-reminder`,
        tone: 'amber',
        icon: ShieldAlert,
        title: `Certificate of insurance ${days < 0 ? 'overdue' : 'due soon'}: ${tenant.name}, Suite ${tenant.suite}`,
        clause: o.clause,
        badge: { label: days < 0 ? formatWithRelativeDays(o.dueDate) : formatWithRelativeDays(o.dueDate), tone: 'amber' },
        sortDays: days,
        action: { label: 'Send reminder', onClick: () => sendReminder(o.id) },
      })
    }

    for (const o of obligations) {
      if (o.type !== 'Insurance' || o.status !== 'Proof uploaded') continue
      const tenant = tenantDisplayById(o.tenantId)
      items.push({
        id: `${o.id}-review`,
        tone: 'blue',
        icon: FileCheck2,
        title: `Certificate ready for review: ${tenant.name}, Suite ${tenant.suite}`,
        clause: o.clause,
        badge: { label: 'Proof uploaded', tone: 'blue' },
        sortDays: -10,
        action: { label: 'Review', onClick: () => navigate(`/app/obligations?focus=${o.id}`) },
      })
    }

    for (const r of maintenanceRequests) {
      if (r.status !== 'Needs decision') continue
      const tenant = tenantDisplayById(r.tenantId)
      const short = r.description.length > 56 ? `${r.description.slice(0, 53)}…` : r.description
      items.push({
        id: `${r.id}-decide`,
        tone: r.decision === 'Needs review' ? 'amber' : 'blue',
        icon: Wrench,
        title: `New request needs a decision: ${short}`,
        clause: r.clause,
        badge: { label: tenant.name, tone: 'neutral' },
        sortDays: -20,
        action: { label: 'Review', onClick: () => navigate(`/app/requests/${r.id}`) },
      })
    }

    for (const o of obligations) {
      if (o.type !== 'Notice deadline' || o.status === 'Closed') continue
      const days = daysFromDemo(o.dueDate)
      if (days > 60) continue
      const tenant = tenantDisplayById(o.tenantId)
      items.push({
        id: `${o.id}-notice`,
        tone: 'blue',
        icon: CalendarClock,
        title: `Renewal notice deadline in ${days} day${days === 1 ? '' : 's'}: ${tenant.name}`,
        clause: o.clause,
        badge: { label: formatWithRelativeDays(o.dueDate), tone: days <= 21 ? 'amber' : 'blue' },
        sortDays: days,
        action: { label: 'Open lease', onClick: () => navigate(`/app/leases/${o.leaseId}`) },
      })
    }

    const flaggedOther = obligations.filter((o) => o.status === 'Flagged' && FLAGGABLE_OTHER_TYPES.includes(o.type))
    const byLease = new Map<string, Obligation[]>()
    for (const o of flaggedOther) {
      const arr = byLease.get(o.leaseId) ?? []
      arr.push(o)
      byLease.set(o.leaseId, arr)
    }
    for (const [leaseId, group] of byLease) {
      const tenant = tenantDisplayById(group[0].tenantId)
      if (group.length >= 2) {
        const minDays = Math.min(...group.map((o) => daysFromDemo(o.dueDate)))
        items.push({
          id: `lease-${leaseId}-terms`,
          tone: 'blue',
          icon: Sparkles,
          title: `AI found ${group.length} terms to confirm in ${tenant.name}’s lease`,
          clause: group[0].clause,
          badge: { label: `${group.length} flagged`, tone: 'blue' },
          sortDays: minDays,
          action: { label: 'Review terms', onClick: () => navigate(`/app/leases/${leaseId}`) },
        })
      } else {
        const o = group[0]
        items.push({
          id: `${o.id}-confirm`,
          tone: 'blue',
          icon: Sparkles,
          title: `${o.title}: ${tenant.name}`,
          clause: o.clause,
          badge: { label: formatWithRelativeDays(o.dueDate), tone: 'neutral' },
          sortDays: daysFromDemo(o.dueDate),
          action: { label: 'Confirm', onClick: () => confirmObligation(o.id) },
        })
      }
    }

    return items.sort((a, b) => a.sortDays - b.sortDays).slice(0, 6)
  }, [obligations, maintenanceRequests, sendReminder, confirmObligation, navigate])

  const comingUp = useMemo<TimelineItem[]>(() => {
    return obligations
      .filter((o) => o.status !== 'Closed')
      .map((o) => ({ o, days: daysFromDemo(o.dueDate) }))
      .filter(({ days }) => days >= 0 && days <= 90)
      .sort((a, b) => a.days - b.days)
      .slice(0, 8)
      .map(({ o, days }) => {
        const tenant = tenantDisplayById(o.tenantId)
        return {
          id: o.id,
          date: formatShortDate(o.dueDate),
          title: `${o.title} — ${tenant.name}`,
          detail: (
            <div className="flex flex-wrap items-center gap-2">
              <ClauseChip clause={o.clause} />
              <span>{days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`}</span>
            </div>
          ),
          tone: days <= 14 ? 'amber' : 'ink',
        }
      })
  }, [obligations])

  const activeLeasesCount = leases.length
  const openRequestsCount = maintenanceRequests.filter((r) => r.status !== 'Done').length
  const obligationsDue30 = obligations.filter((o) => o.status !== 'Closed' && daysFromDemo(o.dueDate) <= 30).length
  const insuranceTotal = tenants.length
  const insuranceNonCompliant = new Set(
    obligations
      .filter((o) => o.type === 'Insurance' && o.status !== 'Closed' && isOverdue(o.dueDate))
      .map((o) => o.tenantId),
  ).size
  const insuranceCompliant = insuranceTotal - insuranceNonCompliant

  const firstName = MANAGER_NAME.split(' ')[0]
  const dateLabel = DEMO_DATE.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="flex flex-col gap-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-wide text-muted">{dateLabel}</p>
        <h1 className="mt-1 text-3xl">Good morning, {firstName}</h1>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-lg">Needs your attention</h2>
          {queue.length > 0 && <span className="text-sm text-muted">{queue.length} item{queue.length === 1 ? '' : 's'}</span>}
        </div>

        {queue.length === 0 ? (
          <EmptyState
            icon={<CheckCircle2 size={28} />}
            title="You're all caught up"
            description="Nothing needs your attention right now. New items will show up here the moment LeaseKeeper flags them."
          />
        ) : (
          <div className="flex flex-col gap-3">
            <AnimatePresence initial={false}>
              {queue.map((item) => {
                const Icon = item.icon
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-3">
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-control ${TONE_BG[item.tone]}`}>
                          <Icon size={18} />
                        </span>
                        <div>
                          <p className="font-display text-base font-semibold leading-snug text-ink">{item.title}</p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <ClauseChip clause={item.clause} />
                            <Badge tone={item.badge.tone}>{item.badge.label}</Badge>
                          </div>
                        </div>
                      </div>
                      <Button size="sm" variant="secondary" className="shrink-0 self-start sm:self-auto" onClick={item.action.onClick}>
                        {item.action.label}
                      </Button>
                    </Card>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>
        )}
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Active leases" value={activeLeasesCount} />
        <Stat
          label="Open requests"
          value={openRequestsCount}
          tone={openRequestsCount > 0 ? 'amber' : 'ink'}
        />
        <Stat label="Obligations due in 30 days" value={obligationsDue30} />
        <Stat
          label="Insurance compliance"
          value={`${insuranceCompliant} of ${insuranceTotal}`}
          detail="current"
          tone={insuranceNonCompliant > 0 ? 'amber' : 'sage'}
        />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg">Coming up (next 90 days)</h2>
        {comingUp.length === 0 ? (
          <Card className="p-4 text-sm text-muted">Nothing on the calendar in the next 90 days.</Card>
        ) : (
          <Card className="p-5">
            <Timeline items={comingUp} />
          </Card>
        )}
      </section>
    </div>
  )
}
