import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutGrid,
  ClipboardCheck,
  FileStack,
  UploadCloud,
  Wrench,
  Receipt,
  Users,
  Menu,
  X,
  Search,
  KeyRound,
  RotateCcw,
} from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { properties } from '../../data'
import { RoleSwitcher } from '../ui/RoleSwitcher'
import { GuidedDemoMenu } from '../ui/GuidedDemoMenu'
import { MANAGER_NAME, COMPANY_NAME } from '../../data'

function useCounts() {
  const { obligations, maintenanceRequests, leases } = useAppState()
  return {
    obligations: obligations.filter((o) => o.status !== 'Closed').length,
    requests: maintenanceRequests.filter((r) => r.status !== 'Done').length,
    leases: leases.length,
  }
}

export function ManagerLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const counts = useCounts()
  const { propertyFilter, setPropertyFilter } = useAppState()

  const navItems = [
    { to: '/app/today', label: 'Today', icon: LayoutGrid, count: undefined as number | undefined },
    { to: '/app/obligations', label: 'Obligations', icon: ClipboardCheck, count: counts.obligations },
    { to: '/app/leases', label: 'Leases', icon: FileStack, count: counts.leases },
    { to: '/app/upload', label: 'Upload a lease', icon: UploadCloud, count: undefined },
    { to: '/app/requests', label: 'Maintenance requests', icon: Wrench, count: counts.requests },
    { to: '/app/charges', label: 'Charges & rent status', icon: Receipt, count: undefined },
    { to: '/app/tenants', label: 'Tenants', icon: Users, count: undefined },
  ]

  return (
    <div className="flex min-h-screen bg-paper">
      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-ink/40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-forest text-cream transition-transform md:static md:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-control bg-forest-2">
              <KeyRound size={18} />
            </span>
            <span className="font-display text-lg font-semibold">LeaseKeeper</span>
          </div>
          <button className="text-cream/70 md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="px-5 pb-3">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="w-full rounded-control border border-cream/20 bg-forest-2 px-3 py-2 text-sm text-cream outline-none"
          >
            <option value="all">All properties</option>
            {properties.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <nav className="flex flex-1 flex-col gap-0.5 px-3">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-cream/10 text-cream' : 'text-cream/75 hover:bg-cream/5 hover:text-cream'
                }`
              }
            >
              <item.icon size={18} />
              <span className="flex-1">{item.label}</span>
              {typeof item.count === 'number' && item.count > 0 && (
                <span className="rounded-full bg-cream/15 px-1.5 py-0.5 text-xs font-mono">{item.count}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <ManagerUserChip />
      </aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur">
          <button className="text-muted md:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <button
            onClick={() => window.dispatchEvent(new CustomEvent('lk:open-palette'))}
            className="flex min-w-0 flex-1 max-w-sm items-center gap-2 rounded-control border border-line bg-paper px-3 py-2 text-sm text-muted"
          >
            <Search size={15} className="shrink-0" />
            <span className="min-w-0 flex-1 truncate text-left">Search leases, tenants, pages…</span>
            <kbd className="shrink-0 rounded border border-line bg-surface px-1.5 py-0.5 font-mono text-[10px]">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-3">
            <GuidedDemoMenu />
            <RoleSwitcher />
            <NavLink
              to="/app/upload"
              className="hidden items-center gap-1.5 rounded-control bg-forest px-3 py-2 text-sm font-medium text-cream hover:bg-forest-2 sm:flex"
            >
              <UploadCloud size={16} />
              Upload lease
            </NavLink>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-content">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

function ManagerUserChip() {
  const { resetDemo } = useAppState()
  return (
    <div className="border-t border-cream/10 px-5 py-4">
      <div className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/15 text-xs font-semibold">
          LS
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-medium">{MANAGER_NAME}</div>
          <div className="truncate text-xs text-cream/60">{COMPANY_NAME}</div>
        </div>
      </div>
      <button
        onClick={resetDemo}
        className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-control border border-cream/15 py-1.5 text-xs text-cream/75 hover:bg-cream/5"
      >
        <RotateCcw size={13} />
        Reset demo
      </button>
    </div>
  )
}
