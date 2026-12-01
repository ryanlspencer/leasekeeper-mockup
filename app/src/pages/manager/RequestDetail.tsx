import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Image as ImageIcon, Send, FileText, UserCheck, PackageSearch } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenantById, propertyById, vendorById, vendorsForTrade, MANAGER_NAME } from '../../data'
import { Badge, Button, Card, EmptyState, Timeline } from '../../components/ui'
import type { TimelineItem } from '../../components/ui'
import { formatShortDate } from '../../lib/dates'
import type { RequestDecision } from '../../types'
import {
  CATEGORY_TO_TRADE,
  DecisionBadge,
  RequestStatusBadge,
  STATUS_ORDER,
  UrgencyBadge,
  decisionReason,
  nextStatus,
} from '../../components/manager/requests/badges'

const DECISION_OPTIONS: RequestDecision[] = ['Landlord', 'Tenant', 'Needs review']

export default function RequestDetail() {
  const { id } = useParams<{ id: string }>()
  const { maintenanceRequests, decideRequest, assignVendor, updateRequestStatus, addRequestNote } = useAppState()
  const [noteText, setNoteText] = useState('')

  const request = maintenanceRequests.find((r) => r.id === id)

  if (!request) {
    return (
      <div className="flex flex-col gap-4">
        <BackLink />
        <EmptyState title="Request not found" description="This maintenance request may have been removed." />
      </div>
    )
  }

  const tenant = tenantById(request.tenantId)
  const property = propertyById(request.propertyId)
  const vendor = request.vendorId ? vendorById(request.vendorId) : undefined
  const trade = CATEGORY_TO_TRADE[request.category]
  const candidateVendors = vendorsForTrade(trade)

  const activity: TimelineItem[] = [
    {
      id: 'submitted',
      date: formatShortDate(request.createdDate),
      title: 'Request submitted',
      detail: `${tenant.name} reported this ${request.category.toLowerCase()} issue.`,
    },
    ...request.notes.map((n, i) => ({
      id: `note-${i}`,
      date: n.date,
      title: `${n.author} added a note`,
      detail: n.text,
      tone: 'ink' as const,
    })),
    {
      id: 'status',
      date: 'Current',
      title: <RequestStatusBadge status={request.status} />,
      tone: request.status === 'Done' ? 'sage' : request.status === 'New' ? 'ink' : 'amber',
    },
  ]

  const atFinalStatus = request.status === 'Done'

  return (
    <div className="flex flex-col gap-6">
      <BackLink />

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl">{tenant.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {property.name} &middot; Suite {tenant.suite}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{request.category}</Badge>
          <UrgencyBadge urgency={request.urgency} />
          <RequestStatusBadge status={request.status} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px]">
        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="text-base">Tenant report</h2>
            <p className="mt-3 text-sm text-ink">{request.description}</p>
            <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <dt className="font-mono text-xs uppercase tracking-wide text-muted">Urgency</dt>
                <dd className="mt-1">
                  <UrgencyBadge urgency={request.urgency} />
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs uppercase tracking-wide text-muted">Access time</dt>
                <dd className="mt-1 text-sm text-ink">{request.accessTime}</dd>
              </div>
            </dl>
            <div className="mt-4">
              <div className="font-mono text-xs uppercase tracking-wide text-muted">Photos</div>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex h-24 flex-col items-center justify-center gap-1.5 rounded-control border border-dashed border-line bg-paper text-muted"
                  >
                    <ImageIcon size={18} />
                    <span className="text-[11px]">Photo placeholder</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base">Lease check</h2>
              <DecisionBadge decision={request.decision} />
            </div>
            <p className="mt-2 text-sm text-muted">{decisionReason(request.decision, request.category)}</p>
            <div className="mt-3 flex items-start gap-2 rounded-control bg-clause px-3 py-3">
              <FileText size={14} className="mt-0.5 shrink-0 text-ink" />
              <div>
                <div className="font-mono text-xs font-semibold text-ink">{request.clause.section}</div>
                <p className="mt-1 text-sm text-ink">&ldquo;{request.clause.text}&rdquo;</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted">
              This is an AI reading of the lease, not a final answer — confirm it or override it below.
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs uppercase tracking-wide text-muted">Override</span>
                <div className="flex rounded-control border border-line bg-paper p-0.5">
                  {DECISION_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      onClick={() => decideRequest(request.id, opt)}
                      className={`rounded-[6px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        request.decision === opt ? 'bg-forest text-cream' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                size="sm"
                variant="secondary"
                icon={<UserCheck size={14} />}
                disabled={atFinalStatus}
                onClick={() => updateRequestStatus(request.id, nextStatus(request.status))}
              >
                Approve &amp; advance
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base">Notes</h2>
            <div className="mt-3 flex flex-col gap-3">
              {request.notes.length === 0 && <p className="text-sm text-muted">No notes yet.</p>}
              {request.notes.map((n, i) => (
                <div key={i} className="rounded-control border border-line bg-paper px-3 py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{n.author}</span>
                    <span className="font-mono text-xs text-muted">{n.date}</span>
                  </div>
                  <p className="mt-1 text-sm text-ink">{n.text}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Add a note for this request…"
                rows={2}
                className="w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-forest-2"
              />
              <Button
                size="sm"
                variant="secondary"
                icon={<Send size={14} />}
                disabled={!noteText.trim()}
                onClick={() => {
                  if (!noteText.trim()) return
                  addRequestNote(request.id, MANAGER_NAME, noteText.trim())
                  setNoteText('')
                }}
                className="self-start"
              >
                Add note
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="text-base">Activity</h2>
            <div className="mt-4">
              <Timeline items={activity} />
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="p-5">
            <h2 className="text-base">Vendor assignment</h2>
            <p className="mt-1 text-xs text-muted">Showing {trade} vendors.</p>
            <select
              value={request.vendorId ?? ''}
              onChange={(e) => {
                if (e.target.value) assignVendor(request.id, e.target.value)
              }}
              className="mt-3 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-forest-2"
            >
              <option value="" disabled>
                Select a vendor&hellip;
              </option>
              {candidateVendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} &middot; {v.pastJobsCount} past jobs
                </option>
              ))}
            </select>
            {vendor ? (
              <div className="mt-3 flex items-center gap-2 rounded-control bg-sage-bg px-3 py-2 text-sm text-sage">
                <PackageSearch size={14} />
                Assigned to {vendor.name}
              </div>
            ) : (
              <div className="mt-3 text-xs text-muted">No vendor assigned yet.</div>
            )}
          </Card>

          <Card className="p-5">
            <h2 className="text-base">Request status</h2>
            <p className="mt-1 text-xs text-muted">Move this request through the pipeline manually.</p>
            <div className="mt-3 flex flex-col gap-1.5">
              {STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  onClick={() => updateRequestStatus(request.id, s)}
                  className={`flex items-center justify-between rounded-control border px-3 py-2 text-left text-sm transition-colors ${
                    request.status === s
                      ? 'border-forest-2 bg-forest/5 text-ink'
                      : 'border-line text-muted hover:border-forest-2 hover:text-ink'
                  }`}
                >
                  {s}
                  {request.status === s && <RequestStatusBadge status={s} />}
                </button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate('/app/requests')}
      className="inline-flex items-center gap-1.5 self-start text-sm text-muted hover:text-ink"
    >
      <ArrowLeft size={15} />
      All requests
    </button>
  )
}
