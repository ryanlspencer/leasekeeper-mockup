import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, FileStack, FileText } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { propertyById } from '../../data'
import {
  Badge,
  Card,
  ClauseChip,
  EmptyState,
  Tabs,
  TableScroll,
  Table,
  Th,
  Td,
  Tr,
  Timeline,
} from '../../components/ui'
import type { TabItem, TimelineItem } from '../../components/ui'
import {
  allLeaseClauses,
  clauseElementId,
  obligationStatusTone,
  responsibleTone,
  tenantDisplayForLease,
} from '../../components/manager/leases/leaseDisplay'
import { formatCurrency, formatPercent } from '../../lib/format'
import { formatLongDate, formatShortDate, formatWithRelativeDays } from '../../lib/dates'
import { AskLeaseChat } from '../../components/AskLeaseChat'

type TabKey = 'summary' | 'obligations' | 'whofixeswhat' | 'dates' | 'documents' | 'ask'

const TABS: TabItem[] = [
  { key: 'summary', label: 'Summary' },
  { key: 'obligations', label: 'Obligations' },
  { key: 'whofixeswhat', label: 'Who fixes what' },
  { key: 'dates', label: 'Dates' },
  { key: 'documents', label: 'Documents' },
  { key: 'ask', label: 'Ask this lease' },
]

export default function LeaseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getLeaseById, obligations } = useAppState()
  const [tab, setTab] = useState<TabKey>('summary')
  const [selectedSection, setSelectedSection] = useState<string | null>(null)
  const viewerRef = useRef<HTMLDivElement>(null)

  const lease = id ? getLeaseById(id) : undefined

  if (!lease) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink navigate={navigate} />
        <EmptyState icon={<FileStack size={28} />} title="Lease not found" description="It may have been removed." />
      </div>
    )
  }

  const tenant = tenantDisplayForLease(lease)
  const property = propertyById(lease.propertyId)
  const leaseObligations = obligations.filter((o) => o.leaseId === lease.id).sort((a, b) => a.dueDate.localeCompare(b.dueDate))
  const allClauses = allLeaseClauses(lease)

  function citeClause(section: string) {
    setSelectedSection(section)
    const el = document.getElementById(clauseElementId(section))
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  const renewalNoticeDue = (() => {
    if (lease.renewalOptionYears <= 0) return null
    const d = new Date(`${lease.endDate}T00:00:00`)
    d.setDate(d.getDate() - lease.renewalNoticeDays)
    return d.toISOString().slice(0, 10)
  })()

  const dateItems: TimelineItem[] = [
    { id: 'start', date: formatShortDate(lease.startDate), title: 'Lease commences' },
    ...(renewalNoticeDue
      ? [
          {
            id: 'renewal-notice',
            date: formatShortDate(renewalNoticeDue),
            title: 'Renewal notice deadline',
            detail: <ClauseChip clause={{ section: '§6.3', text: '' }} onClick={() => citeClause('§6.3')} />,
            tone: 'amber' as const,
          },
        ]
      : []),
    { id: 'end', date: formatShortDate(lease.endDate), title: 'Lease term ends' },
    ...leaseObligations.map((o) => ({
      id: o.id,
      date: formatShortDate(o.dueDate),
      title: o.title,
      detail: <ClauseChip clause={o.clause} onClick={() => citeClause(o.clause.section)} />,
    })),
  ].sort((a, b) => a.date.localeCompare(b.date))

  return (
    <div className="flex flex-col gap-5">
      <BackLink navigate={navigate} />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl">{tenant.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {property.name} &middot; Suite {tenant.suite}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={lease.type === 'NNN' ? 'blue' : 'neutral'}>{lease.type}</Badge>
          <Badge tone="neutral">
            {formatLongDate(lease.startDate)} &ndash; {formatLongDate(lease.endDate)}
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div ref={viewerRef} className="lg:sticky lg:top-20 lg:self-start lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto">
          <Card className="overflow-hidden">
            <div className="flex items-center gap-2 border-b border-line bg-paper px-4 py-2.5">
              <FileText size={14} className="text-muted" />
              <span className="font-mono text-xs uppercase tracking-wide text-muted">Lease document (excerpt)</span>
            </div>
            <div className="flex flex-col gap-5 p-5">
              {allClauses.map((c) => (
                <div
                  key={c.section}
                  id={clauseElementId(c.section)}
                  className={`rounded-control px-3 py-2.5 transition-colors duration-500 ${
                    selectedSection === c.section ? 'bg-clause' : ''
                  }`}
                >
                  <div className="font-mono text-xs font-semibold text-ink">{c.section}</div>
                  <p className="mt-1 font-display text-sm leading-relaxed text-ink">{c.text}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Tabs tabs={TABS} active={tab} onChange={(k) => setTab(k as TabKey)} />

          {tab === 'summary' && (
            <div className="flex flex-col gap-4">
              <SummaryRow label="Parties & premises">
                {tenant.name} &middot; {property.name}, Suite {tenant.suite}
              </SummaryRow>
              <SummaryRow label="Term" clause="§3.1" onCite={citeClause}>
                {formatLongDate(lease.startDate)} &ndash; {formatLongDate(lease.endDate)}
              </SummaryRow>
              <SummaryRow label="Base rent" clause="§4.1" onCite={citeClause}>
                {formatCurrency(lease.baseRentMonthly)} / month
              </SummaryRow>
              <SummaryRow label="Annual increase" clause="§4.8" onCite={citeClause}>
                {formatPercent(lease.annualIncreasePct)} each anniversary
              </SummaryRow>
              <SummaryRow label="Pro-rata share (CAM)" clause="§5.2" onCite={citeClause}>
                {formatPercent(lease.proRataSharePct)}
              </SummaryRow>
              <SummaryRow label="Renewal option" clause="§6.3" onCite={citeClause}>
                {lease.renewalOptionYears > 0
                  ? `${lease.renewalOptionYears} year option, ${lease.renewalNoticeDays} days' notice`
                  : 'None'}
              </SummaryRow>
              <SummaryRow label="Insurance required" clause="§7.2" onCite={citeClause}>
                {formatCurrency(lease.insurance.generalLiabilityPerOccurrence)} general liability
                {lease.insurance.additionalInsuredRequired ? ', landlord named as additional insured' : ''}
              </SummaryRow>
              {lease.amendments.length > 0 && (
                <SummaryRow label="Amendments">{lease.amendments.length} on file &mdash; see Documents tab</SummaryRow>
              )}
            </div>
          )}

          {tab === 'obligations' &&
            (leaseObligations.length === 0 ? (
              <EmptyState title="No obligations" description="LeaseKeeper hasn't flagged anything for this lease." />
            ) : (
              <TableScroll>
                <Table>
                  <thead>
                    <Tr>
                      <Th>Obligation</Th>
                      <Th>Due</Th>
                      <Th>Clause</Th>
                      <Th>Status</Th>
                    </Tr>
                  </thead>
                  <tbody>
                    {leaseObligations.map((o) => (
                      <Tr key={o.id}>
                        <Td className="font-medium text-ink">{o.title}</Td>
                        <Td className="font-mono text-xs text-muted">{formatWithRelativeDays(o.dueDate)}</Td>
                        <Td>
                          <ClauseChip clause={o.clause} onClick={() => citeClause(o.clause.section)} />
                        </Td>
                        <Td>
                          <Badge tone={obligationStatusTone(o.status)}>{o.status}</Badge>
                        </Td>
                      </Tr>
                    ))}
                  </tbody>
                </Table>
              </TableScroll>
            ))}

          {tab === 'whofixeswhat' && (
            <TableScroll>
              <Table>
                <thead>
                  <Tr>
                    <Th>System</Th>
                    <Th>Responsible</Th>
                    <Th>Clause</Th>
                  </Tr>
                </thead>
                <tbody>
                  {lease.whoFixesWhat.map((w) => (
                    <Tr key={w.system}>
                      <Td className="font-medium text-ink">{w.system}</Td>
                      <Td>
                        <Badge tone={responsibleTone(w.responsible)}>{w.responsible}</Badge>
                      </Td>
                      <Td>
                        <ClauseChip clause={w.clause} onClick={() => citeClause(w.clause.section)} />
                      </Td>
                    </Tr>
                  ))}
                </tbody>
              </Table>
            </TableScroll>
          )}

          {tab === 'dates' && (
            <Card className="p-5">
              <Timeline items={dateItems} />
            </Card>
          )}

          {tab === 'documents' && (
            <div className="flex flex-col gap-3">
              <DocRow title="Lease agreement" meta={`Signed ${formatShortDate(lease.startDate)}`} />
              {lease.amendments.map((a) => (
                <DocRow key={a.id} title={`Amendment — ${formatShortDate(a.effectiveDate)}`} meta={a.summary} />
              ))}
              {leaseObligations
                .filter((o) => o.uploadedFileName)
                .map((o) => (
                  <DocRow key={o.id} title={o.uploadedFileName!} meta={`Uploaded for ${o.title.toLowerCase()}`} />
                ))}
            </div>
          )}

          {tab === 'ask' && <AskLeaseChat lease={lease} onCiteClause={citeClause} />}
        </div>
      </div>
    </div>
  )
}

function SummaryRow({
  label,
  clause,
  onCite,
  children,
}: {
  label: string
  clause?: string
  onCite?: (section: string) => void
  children: React.ReactNode
}) {
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <div className="font-mono text-xs uppercase tracking-wide text-muted">{label}</div>
        <div className="mt-1 text-sm font-medium text-ink">{children}</div>
      </div>
      {clause && onCite && <ClauseChip clause={{ section: clause, text: '' }} onClick={() => onCite(clause)} />}
    </Card>
  )
}

function DocRow({ title, meta }: { title: string; meta: string }) {
  return (
    <Card className="flex items-start gap-3 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-control bg-paper text-forest">
        <FileText size={16} />
      </span>
      <div>
        <p className="text-sm font-medium text-ink">{title}</p>
        <p className="mt-0.5 text-xs text-muted">{meta}</p>
      </div>
    </Card>
  )
}

function BackLink({ navigate }: { navigate: ReturnType<typeof useNavigate> }) {
  return (
    <button
      onClick={() => navigate('/app/leases')}
      className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-ink"
    >
      <ArrowLeft size={15} />
      All leases
    </button>
  )
}
