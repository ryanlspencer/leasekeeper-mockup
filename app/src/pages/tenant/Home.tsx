import { useState } from 'react'
import { ShieldAlert, Wrench, CheckCircle2, X, Building2 } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenantById, propertyById, DEMO_TENANT_ID } from '../../data'
import { Button, Card, Badge } from '../../components/ui'
import type { Tone } from '../../components/ui'
import { AttentionCard } from '../../components/tenant/AttentionCard'
import { formatCurrency } from '../../lib/format'
import { formatWithRelativeDays } from '../../lib/dates'

const REQUEST_STATUS_TONE: Record<string, Tone> = {
  New: 'amber',
  'Needs decision': 'amber',
  Assigned: 'blue',
  'Waiting on tenant': 'amber',
  Done: 'sage',
}

export default function TenantHome() {
  const { obligations, maintenanceRequests, charges, payCharge } = useAppState()
  const tenant = tenantById(DEMO_TENANT_ID)
  const property = propertyById(tenant.propertyId)
  const [showPaySheet, setShowPaySheet] = useState(false)

  const openObligations = obligations.filter((o) => o.tenantId === DEMO_TENANT_ID && o.status !== 'Closed')
  const openRequests = maintenanceRequests.filter((r) => r.tenantId === DEMO_TENANT_ID)
  const openRequestsNeedingAttention = openRequests.filter((r) => r.status !== 'Done')
  const charge = charges.find((c) => c.tenantId === DEMO_TENANT_ID)

  const attentionCount = openObligations.length + openRequestsNeedingAttention.length

  const handleConfirmPayment = () => {
    payCharge(DEMO_TENANT_ID)
    setShowPaySheet(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="font-mono text-xs font-semibold uppercase tracking-wide text-muted">Suite {tenant.suite} &middot; {property.name}</p>
        <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Hi, {tenant.name}</h1>
        <p className="mt-1 text-sm text-muted">
          {attentionCount === 0
            ? "You're all caught up — nothing needs your attention right now."
            : `You have ${attentionCount} ${attentionCount === 1 ? 'thing' : 'things'} that need${attentionCount === 1 ? 's' : ''} your attention.`}
        </p>
      </div>

      {attentionCount > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-display text-lg font-semibold text-ink">What needs your attention</h2>
          {openObligations.map((o) => (
            <AttentionCard
              key={o.id}
              tone="amber"
              icon={<ShieldAlert size={18} />}
              title={o.type === 'Insurance' ? 'Certificate of insurance overdue' : o.title}
              description={
                o.type === 'Insurance'
                  ? `Your certificate of insurance was due ${formatWithRelativeDays(o.dueDate)}. Upload the new one.`
                  : `${o.description} Due ${formatWithRelativeDays(o.dueDate)}.`
              }
              to={o.type === 'Insurance' ? '/tenant/insurance' : undefined}
              ctaLabel="Upload certificate"
            />
          ))}
          {openRequestsNeedingAttention.map((r) => (
            <AttentionCard
              key={r.id}
              tone={r.status === 'Assigned' ? 'blue' : 'amber'}
              icon={<Wrench size={18} />}
              title={`${r.category} request: ${r.status}`}
              description={r.description}
            />
          ))}
        </section>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-semibold text-ink">Rent</h2>
        {charge ? (
          charge.status === 'Paid' ? (
            <Card className="flex items-center gap-3 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-sage-bg text-sage">
                <CheckCircle2 size={18} />
              </span>
              <div>
                <p className="font-display text-base font-semibold text-ink">
                  {charge.month} rent is paid
                </p>
                <p className="text-sm text-muted">
                  {formatCurrency(charge.paidAmount)} received &middot; thank you.
                </p>
              </div>
            </Card>
          ) : (
            <Card className="flex flex-col gap-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-muted">{charge.month}</p>
                  <p className="font-display text-2xl font-semibold tabular-nums text-ink">
                    {formatCurrency(charge.total - charge.paidAmount)}
                  </p>
                  <p className="text-sm text-muted">due now &middot; rent is due the 1st of each month, §4.1</p>
                </div>
                <Badge tone={charge.status === 'Late' ? 'amber' : 'amber'}>{charge.status}</Badge>
              </div>
              <Button onClick={() => setShowPaySheet(true)} className="w-full">
                Pay rent
              </Button>
            </Card>
          )
        ) : (
          <Card className="p-4 text-sm text-muted">No rent charge found for this period.</Card>
        )}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-semibold text-ink">Open requests</h2>
        {openRequests.length === 0 ? (
          <Card className="p-4 text-sm text-muted">No maintenance requests right now.</Card>
        ) : (
          openRequests.map((r) => (
            <Card key={r.id} className="flex flex-col gap-2 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-base font-semibold text-ink">{r.category}</p>
                  <p className="text-sm text-muted line-clamp-2">{r.description}</p>
                </div>
                <Badge tone={REQUEST_STATUS_TONE[r.status] ?? 'neutral'}>{r.status}</Badge>
              </div>
            </Card>
          ))
        )}
      </section>

      {showPaySheet && charge && (
        <div className="fixed inset-0 z-40 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={() => setShowPaySheet(false)}>
          <Card
            className="w-full max-w-sm p-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-forest text-cream">
                <Building2 size={18} />
              </span>
              <button
                aria-label="Close"
                onClick={() => setShowPaySheet(false)}
                className="flex h-11 w-11 items-center justify-center text-muted hover:text-ink"
              >
                <X size={18} />
              </button>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">Confirm payment</h3>
            <p className="mt-1 text-sm text-muted">{charge.month} rent for {tenant.name}</p>
            <p className="mt-4 font-display text-3xl font-semibold tabular-nums text-ink">
              {formatCurrency(charge.total - charge.paidAmount)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Base rent {formatCurrency(charge.baseRent)} + CAM estimate {formatCurrency(charge.camEstimate)}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button onClick={handleConfirmPayment} className="w-full">
                Confirm payment
              </Button>
              <Button variant="secondary" onClick={() => setShowPaySheet(false)} className="w-full">
                Cancel
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  )
}
