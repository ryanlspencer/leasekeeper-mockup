import { useRef, useState, type ChangeEvent } from 'react'
import { ShieldCheck, FileCheck2, AlertTriangle, Upload } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { DEMO_TENANT_ID } from '../../data'
import { Button, Card, ClauseChip, EmptyState } from '../../components/ui'
import { formatCurrency } from '../../lib/format'

type Phase = 'before' | 'checking' | 'result'

export default function TenantInsurance() {
  const { obligations, getLeaseForTenant, uploadInsuranceProof } = useAppState()
  const lease = getLeaseForTenant(DEMO_TENANT_ID)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [phase, setPhase] = useState<Phase>('before')

  const obligation = obligations.find(
    (o) => o.tenantId === DEMO_TENANT_ID && o.type === 'Insurance' && o.status !== 'Closed',
  )

  if (!obligation || !lease) {
    return (
      <EmptyState
        icon={<ShieldCheck size={32} />}
        title="You're all caught up on insurance"
        description="There's nothing outstanding for your certificate of insurance right now."
      />
    )
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    uploadInsuranceProof(obligation.id, file.name)
    setPhase('checking')
    window.setTimeout(() => setPhase('result'), 1600)
  }

  const hasFailure = obligation.coiCheck?.some((c) => c.result === 'fail') ?? false

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Certificate of insurance</h1>
        <p className="mt-1 text-sm text-muted">
          {phase === 'before'
            ? `Yours ${obligation.status === 'Tenant notified' ? 'is overdue' : 'needs attention'} — here's what your lease requires.`
            : 'Reviewing your upload.'}
        </p>
      </div>

      {phase === 'before' && (
        <>
          <Card className="flex flex-col gap-3 p-4">
            <h2 className="font-display text-base font-semibold text-ink">What your lease requires</h2>
            <ul className="flex flex-col gap-2 text-sm text-ink">
              <li className="flex items-start gap-2">
                <FileCheck2 size={16} className="mt-0.5 shrink-0 text-forest" />
                General liability coverage of at least {formatCurrency(lease.insurance.generalLiabilityPerOccurrence)} per occurrence
              </li>
              {lease.insurance.additionalInsuredRequired && (
                <li className="flex items-start gap-2">
                  <FileCheck2 size={16} className="mt-0.5 shrink-0 text-forest" />
                  Your landlord and property manager named as additional insureds
                </li>
              )}
              <li className="flex items-start gap-2">
                <FileCheck2 size={16} className="mt-0.5 shrink-0 text-forest" />
                {lease.insurance.expirationRule}
              </li>
            </ul>
            <div className="flex items-start gap-2 rounded-control bg-paper p-3">
              <ClauseChip clause={obligation.clause} />
              <p className="text-sm text-muted">{obligation.clause.text}</p>
            </div>
          </Card>

          <Card className="flex flex-col items-center gap-3 p-6 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-control bg-paper text-forest">
              <Upload size={22} />
            </span>
            <div>
              <p className="font-display text-base font-semibold text-ink">Upload your certificate</p>
              <p className="mt-1 text-sm text-muted">PDF, JPG, or PNG</p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button onClick={() => fileInputRef.current?.click()} className="w-full">
              Choose file
            </Button>
          </Card>
        </>
      )}

      {phase === 'checking' && (
        <Card className="flex flex-col items-center gap-4 p-8 text-center">
          <div className="h-2 w-full overflow-hidden rounded-full bg-line">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-forest" />
          </div>
          <p className="font-display text-base font-semibold text-ink">
            We're checking it against your lease&hellip;
          </p>
          <p className="text-sm text-muted">This usually takes a few seconds.</p>
        </Card>
      )}

      {phase === 'result' && (
        <Card className="flex flex-col items-center gap-3 p-8 text-center">
          <span
            className={`flex h-12 w-12 items-center justify-center rounded-full ${
              hasFailure ? 'bg-amber-bg text-amber' : 'bg-sage-bg text-sage'
            }`}
          >
            {hasFailure ? <AlertTriangle size={22} /> : <ShieldCheck size={22} />}
          </span>
          <p className="font-display text-xl font-semibold text-ink">
            {hasFailure ? "Thanks — we're reviewing it" : 'All set!'}
          </p>
          <p className="text-sm text-muted">
            {hasFailure
              ? "We're reviewing your certificate and will reach out if anything's missing."
              : 'Your certificate of insurance meets everything required under your lease.'}
          </p>
          <p className="text-xs text-muted">Uploaded: {obligation.uploadedFileName}</p>
        </Card>
      )}
    </div>
  )
}
