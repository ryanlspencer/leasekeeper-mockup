import { useNavigate } from 'react-router-dom'
import { useAppState } from '../../state/AppStateContext'

export function RoleSwitcher() {
  const { role, setRole } = useAppState()
  const navigate = useNavigate()

  function go(next: 'manager' | 'tenant') {
    setRole(next)
    navigate(next === 'manager' ? '/app/today' : '/tenant/home')
  }

  return (
    <div className="flex items-center gap-1 rounded-full bg-paper p-1 text-sm">
      <span className="hidden px-2 font-mono text-xs uppercase tracking-wide text-muted sm:inline">Viewing as</span>
      <button
        onClick={() => go('manager')}
        className={`rounded-full px-3 py-1.5 font-medium transition-colors ${
          role === 'manager' ? 'bg-forest text-cream' : 'text-muted hover:text-ink'
        }`}
      >
        Manager
      </button>
      <button
        onClick={() => go('tenant')}
        className={`rounded-full px-3 py-1.5 font-medium transition-colors ${
          role === 'tenant' ? 'bg-forest text-cream' : 'text-muted hover:text-ink'
        }`}
      >
        Tenant
      </button>
    </div>
  )
}
