import { NavLink, Outlet } from 'react-router-dom'
import { Home, Wrench, FileText, MessageCircle, KeyRound } from 'lucide-react'
import { RoleSwitcher } from '../ui/RoleSwitcher'

const TABS = [
  { to: '/tenant/home', label: 'Home', icon: Home },
  { to: '/tenant/request', label: 'Request', icon: Wrench },
  { to: '/tenant/lease', label: 'Lease', icon: FileText },
  { to: '/tenant/messages', label: 'Messages', icon: MessageCircle },
]

export function TenantLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-control bg-forest text-cream">
            <KeyRound size={16} />
          </span>
          <span className="font-display text-base font-semibold">LeaseKeeper</span>
        </div>
        <RoleSwitcher />
      </header>

      <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-24 pt-5">
        <Outlet />
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-lg items-stretch justify-around">
          {TABS.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium ${
                  isActive ? 'text-forest' : 'text-muted'
                }`
              }
            >
              <tab.icon size={20} />
              {tab.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
