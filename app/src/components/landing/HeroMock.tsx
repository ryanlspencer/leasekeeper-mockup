import { ShieldAlert, Wrench, CalendarClock, FileText } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { ClauseChip } from '../ui/ClauseChip'

/**
 * A static, non-interactive, code-rendered mock of the manager app's
 * "Today" screen — not a picture, not a slide. Built from the same UI kit
 * (Badge, ClauseChip) and the same realistic data shapes the real app
 * uses, so the hero shows actual product UI, not an illustration.
 */
const MOCK_CARDS = [
  {
    icon: ShieldAlert,
    tone: 'amber' as const,
    title: 'Certificate of insurance',
    subtitle: 'Juniper Dental · Suite 210',
    status: 'Tenant notified',
    clause: { section: '§8.2', text: 'Tenant shall deliver an annual certificate of insurance…' },
  },
  {
    icon: CalendarClock,
    tone: 'blue' as const,
    title: 'Renewal notice deadline',
    subtitle: 'Bridger Fitness · Geneva Rd',
    status: 'Due in 12 days',
    clause: { section: '§6.3', text: 'Tenant shall exercise its renewal option by written notice…' },
  },
  {
    icon: Wrench,
    tone: 'sage' as const,
    title: 'HVAC service contract renewal',
    subtitle: 'Lumen Design Studio · Suite 205',
    status: 'Confirmed',
    clause: { section: '§9.6', text: 'Tenant shall maintain a preventive maintenance contract…' },
  },
]

export function HeroMock() {
  return (
    <div
      aria-hidden="true"
      className="select-none rounded-card border border-line bg-surface shadow-soft"
    >
      {/* Browser-chrome-ish top bar */}
      <div className="flex items-center gap-2 rounded-t-card border-b border-line bg-paper px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-amber/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-sage/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-blue/70" />
        <span className="ml-2 font-mono text-[11px] text-muted">LeaseKeeper — Today</span>
      </div>

      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wide text-muted">
            Needs your attention
          </span>
          <span className="font-mono text-[11px] text-muted">3 of 24 leases</span>
        </div>

        <div className="mt-3 flex flex-col gap-2.5">
          {MOCK_CARDS.map((card) => (
            <div
              key={card.title}
              className="flex items-start gap-3 rounded-control border border-line bg-paper p-3"
            >
              <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-control bg-surface text-forest-2">
                <card.icon size={16} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{card.title}</p>
                  <Badge tone={card.tone}>{card.status}</Badge>
                </div>
                <p className="mt-0.5 truncate text-xs text-muted">{card.subtitle}</p>
                <div className="mt-2">
                  <ClauseChip clause={card.clause} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-1.5 text-xs text-muted">
          <FileText size={13} />
          Every item cites the exact clause it came from.
        </div>
      </div>
    </div>
  )
}
