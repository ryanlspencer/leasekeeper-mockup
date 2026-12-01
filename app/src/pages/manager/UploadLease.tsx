import { useEffect, useMemo, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Check,
  Sparkles,
} from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { Badge, Button, Card, ClauseChip } from '../../components/ui'
import type { Tone } from '../../components/ui'
import { buildSampleLease } from '../../data/sampleUpload'
import { formatCurrency } from '../../lib/format'
import { formatLongDate } from '../../lib/dates'
import { responsibleTone } from '../../components/manager/leases/leaseDisplay'

type Step = 'upload' | 'reading' | 'review'

const READING_STEPS = [
  'Reading 38 pages',
  'Finding dates and rent schedule',
  'Finding maintenance responsibilities',
  'Checking insurance requirements',
]

export default function UploadLease() {
  const navigate = useNavigate()
  const { addLease } = useAppState()
  const [step, setStep] = useState<Step>('upload')
  const [fileName, setFileName] = useState<string | null>(null)
  const [includeAmendment, setIncludeAmendment] = useState(true)
  const [dragOver, setDragOver] = useState(false)
  const [readingDone, setReadingDone] = useState(0)

  const [insuranceConfirmed, setInsuranceConfirmed] = useState(false)
  const [renewalConfirmed, setRenewalConfirmed] = useState(false)
  const [amendmentResolution, setAmendmentResolution] = useState<'pending' | 'use-amendment' | 'keep-original'>('pending')

  const sample = useMemo(() => buildSampleLease(), [])

  useEffect(() => {
    if (step !== 'reading') return
    setReadingDone(0)
    const timers = READING_STEPS.map((_, i) =>
      window.setTimeout(() => setReadingDone(i + 1), (i + 1) * 1200),
    )
    const finish = window.setTimeout(() => setStep('review'), READING_STEPS.length * 1200 + 400)
    return () => {
      timers.forEach(window.clearTimeout)
      window.clearTimeout(finish)
    }
  }, [step])

  function startReading(name: string) {
    setFileName(name)
    setStep('reading')
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files?.[0]
    startReading(file?.name ?? 'uploaded-lease.pdf')
  }

  const amendmentNeedsResolution = includeAmendment && amendmentResolution === 'pending'
  const canSave = insuranceConfirmed && renewalConfirmed && !amendmentNeedsResolution

  function handleSave() {
    const finalLease = {
      ...sample.lease,
      annualIncreasePct: includeAmendment && amendmentResolution === 'use-amendment' ? 2.5 : sample.lease.annualIncreasePct,
      amendments: includeAmendment ? sample.lease.amendments : [],
    }
    addLease(finalLease, sample.obligations)
    navigate('/app/today')
  }

  if (step === 'upload') {
    return (
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <div>
          <h1 className="text-2xl">Upload a lease</h1>
          <p className="mt-1 text-sm text-muted">
            Drop in a commercial lease and LeaseKeeper will read it once and turn it into dates, tasks, and
            answers.
          </p>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragOver(true)
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center gap-3 rounded-card border-2 border-dashed p-12 text-center transition-colors ${
            dragOver ? 'border-forest-2 bg-paper' : 'border-line bg-surface'
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-control bg-paper text-forest">
            <UploadCloud size={26} />
          </span>
          <div>
            <p className="text-base font-semibold text-ink">Drag a lease PDF here</p>
            <p className="mt-1 text-sm text-muted">or</p>
          </div>
          <label className="cursor-pointer text-sm font-semibold text-forest-2 hover:underline">
            Browse files
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) startReading(file.name)
              }}
            />
          </label>
        </div>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-line" />
          <span className="font-mono text-xs uppercase tracking-wide text-muted">or</span>
          <div className="h-px flex-1 bg-line" />
        </div>

        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-paper text-forest">
              <FileText size={18} />
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">Use sample lease</p>
              <p className="mt-0.5 text-sm text-muted">
                A new NNN lease for Zion Veterinary Clinic at Riverwoods Plaza, Suite 107 — with one amendment.
              </p>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={includeAmendment}
              onChange={(e) => setIncludeAmendment(e.target.checked)}
              className="h-4 w-4 rounded border-line accent-forest"
            />
            Add amendment 1 (rent escalation change)
          </label>
          <Button onClick={() => startReading('Zion Veterinary Clinic — Sample Lease.pdf')} className="self-start">
            Use sample lease
          </Button>
        </Card>
      </div>
    )
  }

  if (step === 'reading') {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6 py-10">
        <div className="text-center">
          <h1 className="text-2xl">Reading {fileName}</h1>
          <p className="mt-1 text-sm text-muted">This usually takes a few seconds.</p>
        </div>
        <Card className="flex flex-col gap-4 p-6">
          {READING_STEPS.map((label, i) => {
            const done = i < readingDone
            const active = i === readingDone
            return (
              <div key={label} className="flex items-center gap-3">
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
                    done ? 'border-forest bg-forest text-cream' : 'border-line text-transparent'
                  }`}
                >
                  <Check size={13} />
                </span>
                <div className="flex-1">
                  <p className={`text-sm ${done || active ? 'text-ink' : 'text-muted'}`}>{label}</p>
                  {!done && (
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-line">
                      <div
                        className={`h-full rounded-full bg-forest transition-all duration-700 ${
                          active ? 'w-2/3 animate-pulse' : 'w-0'
                        }`}
                      />
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </Card>
      </div>
    )
  }

  // review
  const { lease } = sample
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl">Review extracted terms</h1>
        <p className="mt-1 text-sm text-muted">
          Confirm anything marked <Badge tone="amber">Check</Badge> before saving.
        </p>
      </div>

      <TermCard title="Parties & premises">
        <Term label="Tenant" value={sample.tenantName} confidence="High" />
        <Term label="Property / Suite" value={`Riverwoods Plaza, Suite ${sample.suite}`} confidence="High" />
      </TermCard>

      <TermCard title="Term & rent">
        <Term
          label="Term"
          value={`${formatLongDate(lease.startDate)} – ${formatLongDate(lease.endDate)}`}
          confidence="High"
          clause={{ section: '§3.1', text: '' }}
        />
        <Term
          label="Base rent"
          value={`${formatCurrency(lease.baseRentMonthly)} / month`}
          confidence="High"
          clause={{ section: '§4.1', text: '' }}
        />
      </TermCard>

      {includeAmendment && (
        <Card className="flex flex-col gap-3 border-amber/40 bg-amber-bg/40 p-5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber" />
            <div>
              <p className="text-sm font-semibold text-ink">Amendment conflict</p>
              <p className="mt-0.5 text-sm text-ink">
                Amendment 1 changes the annual increase from 3% to 2.5%, effective{' '}
                {formatLongDate(lease.amendments[0]?.effectiveDate ?? lease.startDate)}. Use 2.5%?
              </p>
            </div>
          </div>
          {amendmentResolution === 'pending' ? (
            <div className="flex gap-2 self-start">
              <Button size="sm" variant="secondary" onClick={() => setAmendmentResolution('keep-original')}>
                Keep 3%
              </Button>
              <Button size="sm" onClick={() => setAmendmentResolution('use-amendment')}>
                Use 2.5%
              </Button>
            </div>
          ) : (
            <Badge tone="sage" icon={<CheckCircle2 size={12} />}>
              Using {amendmentResolution === 'use-amendment' ? '2.5%' : '3%'}
            </Badge>
          )}
        </Card>
      )}

      <TermCard title="Critical dates">
        <Term
          label="Renewal notice window"
          value={`${lease.renewalNoticeDays} days before term end`}
          confidence={renewalConfirmed ? 'High' : 'Check'}
          clause={{ section: '§6.3', text: '' }}
          onConfirm={() => setRenewalConfirmed(true)}
        />
        <Term
          label="First certificate of insurance due"
          value={formatLongDate(sample.obligations[0]?.dueDate ?? lease.startDate)}
          confidence="High"
          clause={{ section: '§8.2', text: '' }}
        />
      </TermCard>

      <TermCard title="Maintenance responsibilities">
        <div className="flex flex-wrap gap-2">
          {lease.whoFixesWhat.slice(0, 6).map((w) => (
            <span
              key={w.system}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-xs"
            >
              {w.system}
              <Badge tone={responsibleTone(w.responsible)}>{w.responsible}</Badge>
            </span>
          ))}
        </div>
      </TermCard>

      <TermCard title="Insurance">
        <Term
          label="General liability minimum"
          value={`${formatCurrency(lease.insurance.generalLiabilityPerOccurrence)} per occurrence`}
          confidence={insuranceConfirmed ? 'High' : 'Check'}
          clause={{ section: '§7.2', text: '' }}
          onConfirm={() => setInsuranceConfirmed(true)}
        />
        <Term
          label="Additional insured required"
          value={lease.insurance.additionalInsuredRequired ? 'Yes' : 'No'}
          confidence="High"
          clause={{ section: '§8.2', text: '' }}
        />
      </TermCard>

      <TermCard title="CAM">
        <Term label="Pro-rata share" value={`${lease.proRataSharePct}%`} confidence="High" clause={{ section: '§5.2', text: '' }} />
      </TermCard>

      <div className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
        <p className="flex items-center gap-2 text-sm text-muted">
          <Sparkles size={15} className="text-forest-2" />
          {canSave ? 'Everything is confirmed.' : 'Confirm the flagged terms above to continue.'}
        </p>
        <Button disabled={!canSave} onClick={handleSave}>
          Approve and save lease
        </Button>
      </div>
    </div>
  )
}

function TermCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="flex flex-col gap-3 p-5">
      <h2 className="font-mono text-xs uppercase tracking-wide text-muted">{title}</h2>
      <div className="flex flex-col gap-3">{children}</div>
    </Card>
  )
}

function Term({
  label,
  value,
  confidence,
  clause,
  onConfirm,
}: {
  label: string
  value: string
  confidence: 'High' | 'Check'
  clause?: { section: string; text: string }
  onConfirm?: () => void
}) {
  const tone: Tone = confidence === 'High' ? 'sage' : 'amber'
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-b-0 last:pb-0">
      <div>
        <p className="text-xs text-muted">{label}</p>
        <p className="mt-0.5 text-sm font-medium text-ink">{value}</p>
      </div>
      <div className="flex items-center gap-2">
        {clause && clause.section && <ClauseChip clause={clause} />}
        {confidence === 'Check' && onConfirm ? (
          <button
            onClick={onConfirm}
            className="inline-flex items-center gap-1 rounded-full bg-amber-bg px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber hover:bg-amber/20"
          >
            Check &middot; confirm
          </button>
        ) : (
          <Badge tone={tone}>{confidence}</Badge>
        )}
      </div>
    </div>
  )
}
