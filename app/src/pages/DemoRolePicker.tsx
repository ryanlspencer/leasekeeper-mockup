import { useNavigate } from 'react-router-dom'
import { Building2, KeyRound, PlayCircle, Smartphone } from 'lucide-react'
import { useAppState } from '../state/AppStateContext'
import { guidedDemoStories } from '../data/guidedDemoSteps'
import { Card } from '../components/ui/Card'

function startGuidedDemo(story: 1 | 2 | 3) {
  window.dispatchEvent(new CustomEvent('lk:start-guided-demo', { detail: { story } }))
}

export default function DemoRolePicker() {
  const { setRole } = useAppState()
  const navigate = useNavigate()

  const enterAs = (role: 'manager' | 'tenant') => {
    setRole(role)
    navigate(role === 'manager' ? '/app/today' : '/tenant/home')
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-content items-center gap-2.5 px-4 py-4 sm:px-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-forest text-cream">
            <KeyRound size={16} />
          </span>
          <span className="font-display text-lg font-semibold text-ink">LeaseKeeper</span>
        </div>
      </header>

      <div className="mx-auto max-w-content px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-xl text-center">
          <span className="font-mono text-xs uppercase tracking-wide text-muted">Live demo</span>
          <h1 className="mt-3 font-display text-3xl font-semibold text-ink sm:text-4xl">
            Who are you today?
          </h1>
          <p className="mt-3 text-base text-muted">
            Same portfolio, two seats at the table. Switch any time from the top bar — actions on one
            side show up on the other.
          </p>
        </div>

        <div className="mx-auto mt-10 grid max-w-3xl grid-cols-1 gap-5 sm:grid-cols-2">
          <button onClick={() => enterAs('manager')} className="group text-left">
            <Card className="flex h-full flex-col gap-4 p-7 transition-colors group-hover:border-forest-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-control bg-forest text-cream">
                <Building2 size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">I&rsquo;m a property manager</h2>
                <p className="mt-1.5 text-sm text-muted">
                  Run Today, Obligations, leases, maintenance, and charges across Summit Ridge&rsquo;s
                  three properties.
                </p>
              </div>
              <span className="mt-auto text-sm font-medium text-forest-2 group-hover:underline">
                Enter the manager app &rarr;
              </span>
            </Card>
          </button>

          <button onClick={() => enterAs('tenant')} className="group text-left">
            <Card className="flex h-full flex-col gap-4 p-7 transition-colors group-hover:border-forest-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-control bg-blue-bg text-blue">
                <Smartphone size={20} />
              </span>
              <div>
                <h2 className="font-display text-xl font-semibold text-ink">I&rsquo;m a tenant</h2>
                <p className="mt-1.5 text-sm text-muted">
                  Pay rent, submit a maintenance request, upload insurance, and ask your lease a
                  question as Juniper Dental.
                </p>
              </div>
              <span className="mt-auto text-sm font-medium text-forest-2 group-hover:underline">
                Enter the tenant portal &rarr;
              </span>
            </Card>
          </button>
        </div>

        <div className="mx-auto mt-16 max-w-3xl">
          <div className="flex items-center gap-2">
            <PlayCircle size={16} className="text-forest-2" />
            <h3 className="font-mono text-xs font-semibold uppercase tracking-wide text-muted">
              Or let LeaseKeeper walk you through it
            </h3>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {guidedDemoStories.map((story) => (
              <button key={story.id} onClick={() => startGuidedDemo(story.id)} className="group text-left">
                <Card className="flex h-full flex-col gap-2 p-5 transition-colors group-hover:border-forest-2">
                  <span className="font-mono text-xs text-muted">Story 0{story.id}</span>
                  <h4 className="text-sm font-semibold text-ink">{story.title}</h4>
                  <span className="mt-auto text-xs font-medium text-forest-2 group-hover:underline">
                    Start guided demo &rarr;
                  </span>
                </Card>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
