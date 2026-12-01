import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  ShieldCheck,
  Wrench,
  CalendarClock,
  Receipt,
  TrendingUp,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  Send,
} from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { propertyById } from '../../data'
import {
  Badge,
  Button,
  ClauseChip,
  Drawer,
  EmptyState,
  Stepper,
  TableScroll,
  Table,
  Th,
  Td,
  Tr,
  Tabs,
} from '../../components/ui'
import type { TabItem } from '../../components/ui'
import type { Obligation, ObligationType } from '../../types'
import { OBLIGATION_STEPS, obligationStepIndex } from '../../lib/obligationSteps'
import { formatWithRelativeDays, isOverdue } from '../../lib/dates'
import { obligationStatusTone, tenantDisplayById } from '../../components/manager/leases/leaseDisplay'

const TYPE_ICON: Record<ObligationType, typeof ShieldCheck> = {
  Insurance: ShieldCheck,
  'Maintenance service': Wrench,
  'Notice deadline': CalendarClock,
  'CAM statement': Receipt,
  'Rent increase': TrendingUp,
}

function defaultCorrectionNote(o: Obligation): string {
  const failing = o.coiCheck?.find((c) => c.result === 'fail')
  return failing
    ? `Thanks for sending this over — we're not able to approve it yet. ${failing.label} isn't met. Could you ask your broker for a corrected certificate?`
    : "Thanks for sending this over — could you ask your broker for a corrected certificate? A couple of items don't quite match what the lease requires."
}

export default function Obligations() {
  const {
    obligations,
    confirmObligation,
    sendReminder,
    approveObligation,
    requestCorrection,
    closeObligation,
  } = useAppState()
  const [searchParams, setSearchParams] = useSearchParams()
  const [tab, setTab] = useState<string>('all')
  const [openId, setOpenId] = useState<string | null>(null)
  const [noteDraft, setNoteDraft] = useState('')

  useEffect(() => {
    const focus = searchParams.get('focus')
    if (focus) {
      setOpenId(focus)
      const next = new URLSearchParams(searchParams)
      next.delete('focus')
      setSearchParams(next, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: obligations.length }
    for (const s of OBLIGATION_STEPS) c[s] = obligations.filter((o) => o.status === s).length
    return c
  }, [obligations])

  const tabs: TabItem[] = [
    { key: 'all', label: 'All', count: counts.all },
    ...OBLIGATION_STEPS.map((s) => ({ key: s, label: s, count: counts[s] })),
  ]

  const filtered = tab === 'all' ? obligations : obligations.filter((o) => o.status === tab)
  const sorted = [...filtered].sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  const open = obligations.find((o) => o.id === openId) ?? null

  useEffect(() => {
    setNoteDraft(open ? defaultCorrectionNote(open) : '')
  }, [open?.id])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl">Obligations</h1>
        <p className="mt-1 text-sm text-muted">
          Every date, delivery, and decision LeaseKeeper pulled out of a lease, tracked through to close.
        </p>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck size={28} />}
          title="Nothing in this view"
          description="Try a different filter above."
        />
      ) : (
        <TableScroll>
          <Table>
            <thead>
              <Tr>
                <Th>Type</Th>
                <Th>Tenant</Th>
                <Th>Property</Th>
                <Th>Due date</Th>
                <Th>Clause</Th>
                <Th className="w-[220px]">Status</Th>
              </Tr>
            </thead>
            <tbody>
              {sorted.map((o) => {
                const tenant = tenantDisplayById(o.tenantId)
                const property = propertyById(o.propertyId)
                const Icon = TYPE_ICON[o.type]
                const overdue = o.status !== 'Closed' && isOverdue(o.dueDate)
                return (
                  <Tr
                    key={o.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => setOpenId(o.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') setOpenId(o.id)
                    }}
                  >
                    <Td>
                      <div className="flex items-center gap-1.5 text-ink">
                        <Icon size={14} className="text-muted" />
                        <span className="font-medium">{o.type}</span>
                      </div>
                    </Td>
                    <Td>
                      <div className="font-medium text-ink">{tenant.name}</div>
                      <div className="text-xs text-muted">Suite {tenant.suite}</div>
                    </Td>
                    <Td className="text-muted">{property.name}</Td>
                    <Td className="font-mono text-xs">
                      {overdue ? (
                        <Badge tone="amber">{formatWithRelativeDays(o.dueDate)}</Badge>
                      ) : (
                        formatWithRelativeDays(o.dueDate)
                      )}
                    </Td>
                    <Td>
                      <ClauseChip clause={o.clause} />
                    </Td>
                    <Td>
                      <Stepper steps={OBLIGATION_STEPS} currentIndex={obligationStepIndex(o.status)} compact />
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
          </Table>
        </TableScroll>
      )}

      <Drawer
        open={Boolean(open)}
        onClose={() => setOpenId(null)}
        title={open ? open.title : ''}
        footer={
          open && (
            <DrawerFooter
              obligation={open}
              noteDraft={noteDraft}
              setNoteDraft={setNoteDraft}
              onConfirm={() => confirmObligation(open.id)}
              onNotify={() => sendReminder(open.id)}
              onApprove={() => approveObligation(open.id)}
              onRequestCorrection={() => requestCorrection(open.id, noteDraft)}
              onClose={() => closeObligation(open.id)}
            />
          )
        }
      >
        {open && <DrawerBody obligation={open} />}
      </Drawer>
    </div>
  )
}

function DrawerBody({ obligation }: { obligation: Obligation }) {
  const tenant = tenantDisplayById(obligation.tenantId)
  const property = propertyById(obligation.propertyId)
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={obligationStatusTone(obligation.status)}>{obligation.status}</Badge>
        <span className="text-sm text-muted">
          {tenant.name} &middot; {property.name}, Suite {tenant.suite}
        </span>
      </div>

      <div>
        <h3 className="font-mono text-xs uppercase tracking-wide text-muted">In plain English</h3>
        <p className="mt-1.5 text-sm text-ink">{obligation.description}</p>
        <p className="mt-1 text-xs text-muted">Due {formatWithRelativeDays(obligation.dueDate)}.</p>
      </div>

      <div>
        <h3 className="font-mono text-xs uppercase tracking-wide text-muted">Source clause</h3>
        <div className="mt-2 flex items-start gap-2 rounded-control bg-clause px-3 py-3">
          <ClauseChip clause={obligation.clause} />
          <p className="text-sm text-ink">&ldquo;{obligation.clause.text}&rdquo;</p>
        </div>
      </div>

      <div>
        <h3 className="font-mono text-xs uppercase tracking-wide text-muted">Progress</h3>
        <div className="mt-3">
          <Stepper steps={OBLIGATION_STEPS} currentIndex={obligationStepIndex(obligation.status)} />
        </div>
      </div>

      {obligation.status === 'Proof uploaded' && (
        <div>
          <h3 className="font-mono text-xs uppercase tracking-wide text-muted">AI check against the lease</h3>
          {obligation.uploadedFileName && (
            <p className="mt-1 text-xs text-muted">Uploaded: {obligation.uploadedFileName}</p>
          )}
          <ul className="mt-2 flex flex-col gap-2">
            {(obligation.coiCheck ?? []).map((c, i) => (
              <li
                key={i}
                className={`flex items-center gap-2 rounded-control px-3 py-2 text-sm ${
                  c.result === 'pass' ? 'bg-sage-bg text-sage' : 'bg-amber-bg text-amber'
                }`}
              >
                {c.result === 'pass' ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
                <span className="flex-1 text-ink">{c.label}</span>
                <span className="font-mono text-xs font-semibold uppercase">
                  {c.result === 'pass' ? 'Pass' : 'Missing'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function DrawerFooter({
  obligation,
  noteDraft,
  setNoteDraft,
  onConfirm,
  onNotify,
  onApprove,
  onRequestCorrection,
  onClose,
}: {
  obligation: Obligation
  noteDraft: string
  setNoteDraft: (v: string) => void
  onConfirm: () => void
  onNotify: () => void
  onApprove: () => void
  onRequestCorrection: () => void
  onClose: () => void
}) {
  if (obligation.status === 'Closed') {
    return <p className="text-sm text-muted">This obligation is closed. Nothing further is needed.</p>
  }

  if (obligation.status === 'Flagged') {
    return (
      <Button className="w-full" onClick={onConfirm}>
        Confirm requirement &amp; due date
      </Button>
    )
  }

  if (obligation.status === 'Confirmed') {
    return (
      <Button className="w-full" icon={<Send size={15} />} onClick={onNotify}>
        Notify tenant
      </Button>
    )
  }

  if (obligation.status === 'Tenant notified') {
    if (obligation.type !== 'Insurance') {
      return (
        <Button className="w-full" onClick={onClose}>
          Mark closed
        </Button>
      )
    }
    return (
      <p className="text-center text-sm text-muted">Waiting on the tenant to upload their certificate.</p>
    )
  }

  // Proof uploaded
  return (
    <div className="flex flex-col gap-2.5">
      <textarea
        value={noteDraft}
        onChange={(e) => setNoteDraft(e.target.value)}
        rows={2}
        className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-forest-2"
      />
      <div className="flex gap-2">
        <Button variant="secondary" className="flex-1" onClick={onRequestCorrection}>
          Request a corrected certificate
        </Button>
        <Button className="flex-1" onClick={onApprove}>
          Approve
        </Button>
      </div>
    </div>
  )
}
