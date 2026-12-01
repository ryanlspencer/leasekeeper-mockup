import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Search, FileStack, User2, Compass } from 'lucide-react'
import { tenants } from '../../data'
import { useAppState } from '../../state/AppStateContext'

interface PaletteItem {
  id: string
  label: string
  sublabel?: string
  icon: React.ReactNode
  go: () => void
}

const STATIC_PAGES = [
  { label: 'Today', path: '/app/today' },
  { label: 'Obligations', path: '/app/obligations' },
  { label: 'Leases', path: '/app/leases' },
  { label: 'Upload a lease', path: '/app/upload' },
  { label: 'Maintenance requests', path: '/app/requests' },
  { label: 'Charges & rent status', path: '/app/charges' },
  { label: 'Tenants', path: '/app/tenants' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { getLeaseForTenant } = useAppState()

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    function onOpenEvent() {
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('lk:open-palette', onOpenEvent)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('lk:open-palette', onOpenEvent)
    }
  }, [])

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  const items: PaletteItem[] = useMemo(() => {
    const pageItems: PaletteItem[] = STATIC_PAGES.map((p) => ({
      id: `page-${p.path}`,
      label: p.label,
      sublabel: 'Page',
      icon: <Compass size={16} />,
      go: () => navigate(p.path),
    }))
    const tenantItems: PaletteItem[] = tenants.map((t) => ({
      id: `tenant-${t.id}`,
      label: t.name,
      sublabel: `Tenant · Suite ${t.suite}`,
      icon: <User2 size={16} />,
      go: () => navigate('/app/tenants'),
    }))
    const leaseItems: PaletteItem[] = tenants
      .map((t): PaletteItem | null => {
        const lease = getLeaseForTenant(t.id)
        if (!lease) return null
        return {
          id: `lease-${lease.id}`,
          label: `${t.name} lease`,
          sublabel: `${lease.type} · Suite ${t.suite}`,
          icon: <FileStack size={16} />,
          go: () => navigate(`/app/leases/${lease.id}`),
        }
      })
      .filter((x): x is PaletteItem => x !== null)
    return [...pageItems, ...leaseItems, ...tenantItems]
  }, [navigate, getLeaseForTenant])

  const filtered = query
    ? items.filter((i) => `${i.label} ${i.sublabel ?? ''}`.toLowerCase().includes(query.toLowerCase()))
    : items.slice(0, 8)

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center pt-24">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-ink/30"
            onClick={() => setOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="relative w-full max-w-lg overflow-hidden rounded-card border border-line bg-surface shadow-xl"
          >
            <div className="flex items-center gap-2 border-b border-line px-4 py-3">
              <Search size={16} className="text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a lease, tenant, or page…"
                className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
              />
              <kbd className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-muted">Esc</kbd>
            </div>
            <div className="max-h-80 overflow-y-auto py-2">
              {filtered.length === 0 && <div className="px-4 py-6 text-center text-sm text-muted">No matches</div>}
              {filtered.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    item.go()
                    setOpen(false)
                  }}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm hover:bg-paper"
                >
                  <span className="text-muted">{item.icon}</span>
                  <span className="flex-1">{item.label}</span>
                  {item.sublabel && <span className="font-mono text-xs text-muted">{item.sublabel}</span>}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
