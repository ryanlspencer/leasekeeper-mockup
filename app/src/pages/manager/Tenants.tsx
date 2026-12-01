import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Users, ChevronRight } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenants, propertyById } from '../../data'
import { Badge, EmptyState, TableScroll, Table, Th, Td, Tr } from '../../components/ui'
import { isOverdue } from '../../lib/dates'

export default function Tenants() {
  const { leases, obligations, maintenanceRequests } = useAppState()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const rows = useMemo(() => {
    return tenants
      .map((tenant) => {
        const property = propertyById(tenant.propertyId)
        const lease = leases.find((l) => l.tenantId === tenant.id)
        const openObligations = obligations.filter((o) => o.tenantId === tenant.id && o.status !== 'Closed')
        const openRequests = maintenanceRequests.filter((r) => r.tenantId === tenant.id && r.status !== 'Done')
        const nonCompliant = obligations.some(
          (o) => o.tenantId === tenant.id && o.type === 'Insurance' && o.status !== 'Closed' && isOverdue(o.dueDate),
        )
        return { tenant, property, lease, openCount: openObligations.length + openRequests.length, nonCompliant }
      })
      .filter(({ tenant, property }) => {
        if (!search.trim()) return true
        const q = search.trim().toLowerCase()
        return tenant.name.toLowerCase().includes(q) || property.name.toLowerCase().includes(q)
      })
      .sort((a, b) => a.tenant.name.localeCompare(b.tenant.name))
  }, [leases, obligations, maintenanceRequests, search])

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl">Tenants</h1>
        <p className="mt-1 text-sm text-muted">Every tenant across Summit Ridge&rsquo;s three properties.</p>
      </div>

      <div className="relative max-w-sm">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tenant or property…"
          className="w-full rounded-control border border-line bg-surface py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-forest-2"
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={<Users size={28} />} title="No tenants match" description="Try a different search term." />
      ) : (
        <TableScroll>
          <Table>
            <thead>
              <Tr>
                <Th>Tenant</Th>
                <Th>Property / Suite</Th>
                <Th>Contact</Th>
                <Th>Compliance</Th>
                <Th>Open items</Th>
                <Th />
              </Tr>
            </thead>
            <tbody>
              {rows.map(({ tenant, property, lease, openCount, nonCompliant }) => (
                <Tr
                  key={tenant.id}
                  className={lease ? 'cursor-pointer' : ''}
                  tabIndex={lease ? 0 : undefined}
                  onClick={() => lease && navigate(`/app/leases/${lease.id}`)}
                  onKeyDown={(e) => {
                    if (lease && e.key === 'Enter') navigate(`/app/leases/${lease.id}`)
                  }}
                >
                  <Td className="font-medium text-ink">{tenant.name}</Td>
                  <Td className="text-muted">
                    {property.name} &middot; Suite {tenant.suite}
                  </Td>
                  <Td>
                    <div className="text-ink">{tenant.contactName}</div>
                    <div className="text-xs text-muted">{tenant.contactEmail}</div>
                  </Td>
                  <Td>
                    <Badge tone={nonCompliant ? 'amber' : 'sage'}>{nonCompliant ? 'Needs attention' : 'Current'}</Badge>
                  </Td>
                  <Td className="font-mono">{openCount}</Td>
                  <Td>{lease && <ChevronRight size={16} className="text-muted" />}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableScroll>
      )}
    </div>
  )
}
