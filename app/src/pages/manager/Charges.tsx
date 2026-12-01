import { RefreshCw, TrendingUp } from 'lucide-react'
import { useAppState } from '../../state/AppStateContext'
import { tenantById, propertyById } from '../../data'
import { Badge, Card, ClauseChip, EmptyState, TableScroll, Table, Th, Td, Tr } from '../../components/ui'
import type { Tone } from '../../components/ui'
import { formatCurrency } from '../../lib/format'
import { formatWithRelativeDays } from '../../lib/dates'
import type { ChargeStatus } from '../../types'
import { tenantDisplayById } from '../../components/manager/leases/leaseDisplay'

const STATUS_TONE: Record<ChargeStatus, Tone> = {
  Paid: 'sage',
  Partial: 'amber',
  Late: 'amber',
}

export default function Charges() {
  const { charges, obligations, leases } = useAppState()
  const sorted = [...charges].sort((a, b) => tenantById(a.tenantId).name.localeCompare(tenantById(b.tenantId).name))
  const rentIncreases = obligations
    .filter((o) => o.type === 'Rent increase' && o.status !== 'Closed')
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl">Charges &amp; rent status</h1>
        <p className="mt-1 text-sm text-muted">
          Read-only — amounts and payment status are synced from accounting, not edited here.
        </p>
      </div>

      <Card className="flex items-center gap-2.5 p-3.5 text-sm text-muted">
        <RefreshCw size={14} className="text-forest-2" />
        Synced from QuickBooks Online 7:00 AM
      </Card>

      <TableScroll>
        <Table>
          <thead>
            <Tr>
              <Th>Tenant</Th>
              <Th>Property</Th>
              <Th>Base rent</Th>
              <Th>CAM / NNN est.</Th>
              <Th>Total</Th>
              <Th>Paid</Th>
              <Th>Status</Th>
            </Tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const tenant = tenantById(c.tenantId)
              const property = propertyById(c.propertyId)
              return (
                <Tr key={c.id}>
                  <Td className="font-medium text-ink">{tenant.name}</Td>
                  <Td className="text-muted">{property.name}</Td>
                  <Td className="font-mono">{formatCurrency(c.baseRent)}</Td>
                  <Td className="font-mono text-muted">{formatCurrency(c.camEstimate)}</Td>
                  <Td className="font-mono font-medium">{formatCurrency(c.total)}</Td>
                  <Td className="font-mono text-muted">{formatCurrency(c.paidAmount)}</Td>
                  <Td>
                    <div className="flex flex-col gap-1">
                      <Badge tone={STATUS_TONE[c.status]}>{c.status}</Badge>
                      {c.lateFeeRule && <span className="text-xs text-muted">{c.lateFeeRule}</span>}
                    </div>
                  </Td>
                </Tr>
              )
            })}
          </tbody>
        </Table>
      </TableScroll>

      <div className="flex flex-col gap-3">
        <h2 className="text-lg">Upcoming rent changes</h2>
        {rentIncreases.length === 0 ? (
          <EmptyState icon={<TrendingUp size={24} />} title="No upcoming rent changes" />
        ) : (
          rentIncreases.map((o) => {
            const tenant = tenantDisplayById(o.tenantId)
            const lease = leases.find((l) => l.id === o.leaseId)
            const newRent = lease ? Math.round(lease.baseRentMonthly * (1 + lease.annualIncreasePct / 100)) : undefined
            return (
              <Card key={o.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-medium text-ink">{tenant.name}</p>
                  <p className="mt-0.5 text-sm text-muted">
                    {lease && newRent
                      ? `${formatCurrency(lease.baseRentMonthly)} → ${formatCurrency(newRent)} (+${lease.annualIncreasePct}%)`
                      : `+${lease?.annualIncreasePct ?? 3}%`}{' '}
                    effective {formatWithRelativeDays(o.dueDate)}
                  </p>
                </div>
                <ClauseChip clause={o.clause} />
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
