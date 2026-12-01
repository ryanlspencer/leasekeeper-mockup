import { useState } from 'react'
import { Wind, Droplet, Zap, Home as HomeIcon, Trees, Wrench, ImagePlus, ArrowLeft } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenantById, DEMO_TENANT_ID } from '../../data'
import { Button } from '../../components/ui'
import { InstantAnswer, WhatsNext } from '../../components/tenant/InstantAnswer'
import type { MaintenanceCategory, MaintenanceRequest } from '../../types'

const CATEGORIES: { value: MaintenanceCategory; icon: typeof Wind }[] = [
  { value: 'HVAC', icon: Wind },
  { value: 'Plumbing', icon: Droplet },
  { value: 'Electrical', icon: Zap },
  { value: 'Roofing', icon: HomeIcon },
  { value: 'Landscaping', icon: Trees },
  { value: 'General', icon: Wrench },
]

const URGENCIES: Array<'Low' | 'Medium' | 'High'> = ['Low', 'Medium', 'High']

type Step = 'category' | 'details' | 'result'

export default function TenantNewRequest() {
  const { submitMaintenanceRequest, getLeaseForTenant } = useAppState()
  const tenant = tenantById(DEMO_TENANT_ID)
  const lease = getLeaseForTenant(DEMO_TENANT_ID)

  const [step, setStep] = useState<Step>('category')
  const [category, setCategory] = useState<MaintenanceCategory | null>(null)
  const [description, setDescription] = useState('')
  const [urgency, setUrgency] = useState<'Low' | 'Medium' | 'High'>('Medium')
  const [accessTime, setAccessTime] = useState('')
  const [photoAdded, setPhotoAdded] = useState(false)
  const [result, setResult] = useState<MaintenanceRequest | null>(null)

  const resetAll = () => {
    setStep('category')
    setCategory(null)
    setDescription('')
    setUrgency('Medium')
    setAccessTime('')
    setPhotoAdded(false)
    setResult(null)
  }

  const handlePickCategory = (c: MaintenanceCategory) => {
    setCategory(c)
    setStep('details')
  }

  const handleSubmit = () => {
    if (!category || !lease) return
    const request = submitMaintenanceRequest({
      tenantId: DEMO_TENANT_ID,
      propertyId: tenant.propertyId,
      leaseId: lease.id,
      category,
      description: description.trim() || `${category} issue reported by tenant.`,
      urgency,
      accessTime: accessTime.trim() || 'Any time',
    })
    setResult(request)
    setStep('result')
  }

  if (step === 'result' && result) {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Request submitted</h1>
          <p className="mt-1 text-sm text-muted">Here's what your lease says about who handles this.</p>
        </div>
        <InstantAnswer decision={result.decision} clause={result.clause} />
        <WhatsNext
          items={[
            "We'll notify your property manager",
            'A vendor will be assigned if needed',
            "You'll get updates here",
          ]}
        />
        <Button variant="secondary" onClick={resetAll} className="w-full">
          Submit another request
        </Button>
      </div>
    )
  }

  if (step === 'details' && category) {
    return (
      <div className="flex flex-col gap-5">
        <button
          onClick={() => setStep('category')}
          className="flex h-11 items-center gap-1.5 self-start text-sm font-medium text-muted hover:text-ink"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wide text-muted">{category}</p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-ink">Tell us what's going on</h1>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="description" className="text-sm font-semibold text-ink">
            Describe the issue
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            placeholder="What's happening, and where?"
            className="rounded-control border border-line bg-surface p-3 text-sm text-ink placeholder:text-muted focus:border-forest-2 focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">Add photos</span>
          <button
            type="button"
            onClick={() => setPhotoAdded(true)}
            className="flex h-24 w-full flex-col items-center justify-center gap-1.5 rounded-control border border-dashed border-line text-muted hover:border-forest-2 hover:text-forest"
          >
            <ImagePlus size={20} />
            <span className="text-sm">{photoAdded ? '1 photo added' : 'Add photo'}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-ink">Urgency</span>
          <div className="flex gap-2">
            {URGENCIES.map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => setUrgency(u)}
                className={`flex h-11 flex-1 items-center justify-center rounded-control border text-sm font-medium transition-colors ${
                  urgency === u ? 'border-forest bg-forest text-cream' : 'border-line bg-surface text-ink hover:border-forest-2'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="accessTime" className="text-sm font-semibold text-ink">
            Best time for access
          </label>
          <input
            id="accessTime"
            value={accessTime}
            onChange={(e) => setAccessTime(e.target.value)}
            placeholder="e.g. Weekdays after 5pm"
            className="h-11 rounded-control border border-line bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-forest-2 focus:outline-none"
          />
        </div>

        <Button onClick={handleSubmit} disabled={!description.trim()} className="w-full">
          Submit request
        </Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">What needs fixing?</h1>
        <p className="mt-1 text-sm text-muted">Pick a category to get started.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map(({ value, icon: Icon }) => (
          <button
            key={value}
            onClick={() => handlePickCategory(value)}
            className="flex min-h-[110px] flex-col items-center justify-center gap-2.5 rounded-card border border-line bg-surface p-4 shadow-soft transition-colors hover:border-forest-2"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-control bg-paper text-forest">
              <Icon size={22} />
            </span>
            <span className="font-display text-base font-semibold text-ink">{value}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
