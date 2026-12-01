import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Wind, Droplet, Zap, Home, Trees, Wrench, Inbox } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenantById, propertyById } from '../../data'
import { Tabs, TableScroll, Table, Th, Td, Tr, EmptyState } from '../../components/ui'
import type { TabItem } from '../../components/ui'
import type { MaintenanceCategory, RequestStatus } from '../../types'
import { DecisionBadge, RequestStatusBadge, UrgencyBadge } from '../../components/manager/requests/badges'

const CATEGORY_ICON: Record<MaintenanceCategory, typeof Wrench> = {
  HVAC: Wind,
  Plumbing: Droplet,
  Electrical: Zap,
  Roofing: Home,
  Landscaping: Trees,
  General: Wrench,
}

const STATUS_TABS: RequestStatus[] = ['New', 'Needs decision', 'Assigned', 'Waiting on tenant', 'Done']

export default function Requests() {
  const { maintenanceRequests } = useAppState()
  const navigate = useNavigate()
  const [tab, setTab] = useState<string>('all')

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: maintenanceRequests.length }
    for (const s of STATUS_TABS) c[s] = maintenanceRequests.filter((r) => r.status === s).length
    return c
  }, [maintenanceRequests])

  const tabs: TabItem[] = [
    { key: 'all', label: 'All', count: counts.all },
    ...STATUS_TABS.map((s) => ({ key: s, label: s, count: counts[s] })),
  ]

  const filtered = tab === 'all' ? maintenanceRequests : maintenanceRequests.filter((r) => r.status === tab)
  const sorted = [...filtered].sort((a, b) => b.createdDate.localeCompare(a.createdDate))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl">Maintenance requests</h1>
        <p className="mt-1 text-sm text-muted">
          Every request is checked against the governing lease the moment it comes in. Confirm or override the call before
          it moves forward.
        </p>
      </div>

      <Tabs tabs={tabs} active={tab} onChange={setTab} />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Inbox size={28} />}
          title="No requests in this view"
          description="Try a different filter above."
        />
      ) : (
        <TableScroll>
          <Table>
            <thead>
              <Tr>
                <Th>Tenant</Th>
                <Th>Category &amp; description</Th>
                <Th>Urgency</Th>
                <Th>Status</Th>
                <Th>Lease check</Th>
              </Tr>
            </thead>
            <tbody>
              {sorted.map((r) => {
                const tenant = tenantById(r.tenantId)
                const property = propertyById(r.propertyId)
                const Icon = CATEGORY_ICON[r.category]
                return (
                  <Tr
                    key={r.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    onClick={() => navigate(`/app/requests/${r.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') navigate(`/app/requests/${r.id}`)
                    }}
                  >
                    <Td>
                      <div className="font-medium text-ink">{tenant.name}</div>
                      <div className="text-xs text-muted">
                        {property.name} &middot; Suite {tenant.suite}
                      </div>
                    </Td>
                    <Td className="max-w-xs">
                      <div className="flex items-center gap-1.5 text-ink">
                        <Icon size={14} className="text-muted" />
                        <span className="font-medium">{r.category}</span>
                      </div>
                      <div className="mt-0.5 max-w-xs truncate text-xs text-muted">{r.description}</div>
                    </Td>
                    <Td>
                      <UrgencyBadge urgency={r.urgency} />
                    </Td>
                    <Td>
                      <RequestStatusBadge status={r.status} />
                    </Td>
                    <Td>
                      <DecisionBadge decision={r.decision} />
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
          </Table>
        </TableScroll>
      )}
    </div>
  )
}
