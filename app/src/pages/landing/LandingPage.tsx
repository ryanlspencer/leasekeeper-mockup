import { useCallback } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { KeyRound, Phone, Wrench, FileCheck, Building2, Home } from 'lucide-react'
import { Button } from '../../components/ui/Button'
import { HeroMock } from '../../components/landing/HeroMock'
import { HowItWorks } from '../../components/landing/HowItWorks'
import { PilotForm } from '../../components/landing/PilotForm'

const PROBLEMS = [
  {
    icon: Phone,
    title: 'Maintenance requests arrive by phone.',
    body: 'A tenant calls or texts, and nobody is sure who is actually responsible for the fix.',
  },
  {
    icon: Wrench,
    title: 'Tenants ask who handles HVAC.',
    body: 'The answer is buried in section nine of a lease nobody has reopened since signing.',
  },
  {
    icon: FileCheck,
    title: 'Managers chase overdue insurance certificates.',
    body: 'Renewal and notice dates slip past because nothing is tracking them automatically.',
  },
]

function scrollToId(id: string, instant?: boolean) {
  document.getElementById(id)?.scrollIntoView({ behavior: instant ? 'auto' : 'smooth', block: 'start' })
}

export default function LandingPage() {
  const prefersReducedMotion = useReducedMotion()
  const goToPilot = useCallback(() => scrollToId('pilot', Boolean(prefersReducedMotion)), [prefersReducedMotion])
  const goToProduct = useCallback(() => scrollToId('product', Boolean(prefersReducedMotion)), [prefersReducedMotion])
  const goToHowItWorks = useCallback(
    () => scrollToId('how-it-works', Boolean(prefersReducedMotion)),
    [prefersReducedMotion],
  )

  return (
    <div className="min-h-screen bg-paper">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-content items-center gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-control bg-forest text-cream">
              <KeyRound size={16} />
            </span>
            <span className="font-display text-lg font-semibold text-ink">LeaseKeeper</span>
          </div>

          <nav className="ml-6 hidden items-center gap-6 md:flex">
            <button onClick={goToProduct} className="text-sm font-medium text-muted hover:text-ink">
              Product
            </button>
            <button onClick={goToHowItWorks} className="text-sm font-medium text-muted hover:text-ink">
              How it works
            </button>
            <button onClick={goToPilot} className="text-sm font-medium text-muted hover:text-ink">
              Pilot
            </button>
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <Button variant="secondary" size="sm" onClick={goToPilot}>
              Request a pilot
            </Button>
            <Link to="/demo">
              <Button size="sm">Try the demo</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero + Problem row */}
      <section id="product" className="bg-forest text-cream">
        <div className="mx-auto max-w-content px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-cream/70">
                Commercial property
              </span>
              <h1 className="mt-4 font-display text-4xl font-semibold leading-tight sm:text-5xl">
                The lease should run the property.
              </h1>
              <p className="mt-4 max-w-md text-base text-cream/80 sm:text-lg">
                AI reads your leases once and turns every clause into dates, tasks, and answers your whole team can
                act on.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link to="/demo">
                  <Button variant="inverse" size="md" className="h-12 px-5 text-sm">
                    Try the live demo
                  </Button>
                </Link>
                <button
                  onClick={goToPilot}
                  className="inline-flex h-12 items-center justify-center rounded-control border border-cream/30 px-5 text-sm font-medium text-cream transition-colors hover:border-cream hover:bg-cream/10"
                >
                  Request a pilot
                </button>
              </div>
            </div>

            <motion.div
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <HeroMock />
            </motion.div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-content px-4 py-16 sm:px-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {PROBLEMS.map((p) => (
            <div key={p.title} className="rounded-card border border-line bg-surface p-5 shadow-soft">
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-amber-bg text-amber">
                <p.icon size={18} />
              </span>
              <h3 className="mt-3 font-display text-lg font-semibold text-ink">{p.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <HowItWorks />

      {/* Built for */}
      <section className="border-y border-line bg-surface">
        <div className="mx-auto max-w-content px-4 py-16 sm:px-6">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-blue">Built for</span>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-card border border-line bg-paper p-5">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-control bg-blue-bg text-blue">
                <Building2 size={18} />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-ink">
                  Third-party commercial property managers
                </h3>
                <p className="mt-1 text-sm text-muted">
                  Running 10–150 leases across retail, flex/industrial, and office for owner clients.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-card border border-line bg-paper p-5">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-control bg-sage-bg text-sage">
                <Home size={18} />
              </span>
              <div>
                <h3 className="font-display text-base font-semibold text-ink">Self-managing commercial landlords</h3>
                <p className="mt-1 text-sm text-muted">
                  Boutique owners handling their own retail, medical office, or small office buildings.
                </p>
              </div>
            </div>
          </div>
          <p className="mt-5 text-sm text-muted">
            Works alongside QuickBooks — LeaseKeeper runs the lease, your accounting software still runs the books.
          </p>
        </div>
      </section>

      {/* Pilot */}
      <section id="pilot" className="mx-auto max-w-content px-4 py-20 sm:px-6">
        <div className="mx-auto max-w-xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-widest text-sage">Pilot program</span>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Run a pilot on your own leases.
          </h2>
          <p className="mt-3 text-base text-muted">
            Tell us a bit about your portfolio and we&rsquo;ll reach out to set up a pilot.
          </p>
        </div>
        <div className="mx-auto mt-8 max-w-xl">
          <PilotForm />
        </div>
      </section>

      <footer className="border-t border-line bg-paper py-8">
        <div className="mx-auto max-w-content px-4 text-center text-xs text-muted sm:px-6">
          Prototype. Data shown is fictional.
        </div>
      </footer>
    </div>
  )
}
