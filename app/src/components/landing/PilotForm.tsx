import { useState, type FormEvent, type ReactNode } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Button } from '../ui/Button'

export function PilotForm() {
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-card border border-line bg-surface p-8 text-center shadow-soft">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-sage-bg text-sage">
          <CheckCircle2 size={24} />
        </span>
        <h3 className="font-display text-xl font-semibold text-ink">Thanks.</h3>
        <p className="text-sm text-muted">We&rsquo;ll reach out within 2 business days.</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Name" htmlFor="pilot-name">
          <input
            id="pilot-name"
            name="name"
            required
            autoComplete="name"
            className="w-full rounded-control border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-forest-2"
            placeholder="Jordan Reyes"
          />
        </Field>
        <Field label="Company" htmlFor="pilot-company">
          <input
            id="pilot-company"
            name="company"
            required
            autoComplete="organization"
            className="w-full rounded-control border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-forest-2"
            placeholder="Summit Ridge Property Co."
          />
        </Field>
        <Field label="Number of leases" htmlFor="pilot-leases">
          <input
            id="pilot-leases"
            name="leaseCount"
            required
            type="number"
            min={1}
            className="w-full rounded-control border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-forest-2"
            placeholder="35"
          />
        </Field>
        <Field label="Email" htmlFor="pilot-email">
          <input
            id="pilot-email"
            name="email"
            required
            type="email"
            autoComplete="email"
            className="w-full rounded-control border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none focus:border-forest-2"
            placeholder="jordan@yourcompany.com"
          />
        </Field>
      </div>
      <Button type="submit" className="mt-5 w-full sm:w-auto">
        Request a pilot
      </Button>
    </form>
  )
}

function Field({ label, htmlFor, children }: { label: string; htmlFor: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm">
      <span className="mb-1.5 block font-medium text-ink">{label}</span>
      {children}
    </label>
  )
}
