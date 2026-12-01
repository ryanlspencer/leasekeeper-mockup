import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, FileStack, ChevronRight } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { properties, propertyById } from '../../data'
import { formatCurrency } from '../../lib/format'
import { formatLongDate, formatWithRelativeDays, isOverdue } from '../../lib/dates'
import { Badge, Card, EmptyState, TableScroll, Table, Th, Td, Tr } from '../../components/ui'
import { tenantDisplayForLease } from '../../components/manager/leases/leaseDisplay'

export default function LeasesList() {
  const { leases } = useAppState()
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [propertyFilterLocal, setPropertyFilterLocal] = useState('all')

  const rows = useMemo(() => {
    return leases
      .map((lease) => {
        const tenant = tenantDisplayForLease(lease)
        const property = propertyById(lease.propertyId)
        return { lease, tenant, property }
      })
      .filter(({ tenant, property }) => {
        if (propertyFilterLocal !== 'all' && property.id !== propertyFilterLocal) return false
        if (!search.trim()) return true
        const q = search.trim().toLowerCase()
        return tenant.name.toLowerCase().includes(q) || property.name.toLowerCase().includes(q)
      })
      .sort((a, b) => a.tenant.name.localeCompare(b.tenant.name))
  }, [leases, search, propertyFilterLocal])

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink">Leases</h1>
          <p className="mt-1 text-sm text-muted">
            Every lease LeaseKeeper has read, with the terms it extracted ready to reference.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative max-w-sm flex-1 min-w-[220px]">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tenant or property…"
            className="w-full rounded-control border border-line bg-surface py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-forest-2"
          />
        </div>
        <select
          value={propertyFilterLocal}
          onChange={(e) => setPropertyFilterLocal(e.target.value)}
          className="rounded-control border border-line bg-surface px-3 py-2.5 text-sm text-ink outline-none focus:border-forest-2"
        >
          <option value="all">All properties</option>
          {properties.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<FileStack size={28} />}
          title="No leases match"
          description="Try a different search term or property filter."
        />
      ) : (
        <TableScroll>
          <Table>
            <thead>
              <tr>
                <Th>Tenant</Th>
                <Th>Property / Suite</Th>
                <Th>Type</Th>
                <Th>Term</Th>
                <Th>Monthly base rent</Th>
                <Th>Next date</Th>
                <Th>Compliance</Th>
                <Th />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ lease, tenant, property }) => {
                const overdue = isOverdue(lease.endDate)
                return (
                  <Tr
                    key={lease.id}
                    className="cursor-pointer"
                    tabIndex={0}
                    role="link"
                    onClick={() => navigate(`/app/leases/${lease.id}`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        navigate(`/app/leases/${lease.id}`)
                      }
                    }}
                  >
                    <Td className="font-medium text-ink">{tenant.name}</Td>
                    <Td className="text-muted">
                      {property.name} · Suite {tenant.suite}
                    </Td>
                    <Td>
                      <Badge tone={lease.type === 'NNN' ? 'blue' : 'neutral'}>{lease.type}</Badge>
                    </Td>
                    <Td className="font-mono text-xs text-muted">
                      {formatLongDate(lease.startDate)} – {formatLongDate(lease.endDate)}
                    </Td>
                    <Td className="font-mono">{formatCurrency(lease.baseRentMonthly)}</Td>
                    <Td className="font-mono text-xs text-muted">
                      {overdue ? (
                        <Badge tone="amber">Expired {formatWithRelativeDays(lease.endDate)}</Badge>
                      ) : (
                        formatWithRelativeDays(lease.endDate)
                      )}
                    </Td>
                    <Td>
                      <Badge tone={overdue ? 'amber' : 'sage'}>{overdue ? 'Review' : 'Current'}</Badge>
                    </Td>
                    <Td>
                      <ChevronRight size={16} className="text-muted" />
                    </Td>
                  </Tr>
                )
              })}
            </tbody>
          </Table>
        </TableScroll>
      )}

      <Card className="p-4 text-xs text-muted">
        Showing {rows.length} of {leases.length} lease{leases.length === 1 ? '' : 's'}.
      </Card>
    </div>
  )
}
