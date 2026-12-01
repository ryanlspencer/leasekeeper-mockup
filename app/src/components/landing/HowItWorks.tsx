import { motion, useReducedMotion } from 'framer-motion'
import { Sparkles, UserCheck, UploadCloud, CheckCheck } from 'lucide-react'
import { ClauseChip } from '../ui/ClauseChip'

const STEPS = [
  {
    icon: Sparkles,
    title: 'AI flags the clause',
    body: 'LeaseKeeper reads the lease once and surfaces the insurance requirement — no manual tagging.',
  },
  {
    icon: UserCheck,
    title: 'Manager confirms',
    body: 'A manager confirms the requirement and the deadline in one click.',
  },
  {
    icon: UploadCloud,
    title: 'Tenant uploads proof',
    body: 'The tenant gets a reminder and uploads their certificate from their own portal.',
  },
  {
    icon: CheckCheck,
    title: 'Manager closes it',
    body: 'LeaseKeeper checks the upload against the lease, and the manager reviews and closes the task.',
  },
]

const CLAUSE_TEXT = 'Tenant shall deliver an annual certificate of insurance evidencing the coverage required under this Lease, naming Landlord as additional insured.'

export function HowItWorks() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section id="how-it-works" className="mx-auto max-w-content px-4 py-20 sm:px-6">
      <div className="max-w-2xl">
        <span className="font-mono text-xs font-semibold uppercase tracking-widest text-amber">
          How it works
        </span>
        <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
          One clause. Four handoffs. Zero PDFs reopened.
        </h2>
      </div>

      <div className="mt-8 rounded-card border border-line bg-surface p-5 shadow-soft">
        <div className="flex flex-wrap items-center gap-2.5">
          <ClauseChip clause={{ section: '§8.2', text: CLAUSE_TEXT }} />
          <p className="rounded-control bg-clause px-3 py-2 text-sm text-ink">{CLAUSE_TEXT}</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map((step, i) => (
          <motion.div
            key={step.title}
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : i * 0.1 }}
            className="relative rounded-card border border-line bg-surface p-4"
          >
            <span className="font-mono text-xs font-semibold text-muted">0{i + 1}</span>
            <span className="mt-2 flex h-10 w-10 items-center justify-center rounded-control bg-sage-bg text-sage">
              <step.icon size={18} />
            </span>
            <h3 className="mt-3 font-display text-base font-semibold text-ink">{step.title}</h3>
            <p className="mt-1.5 text-sm text-muted">{step.body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  )
}
