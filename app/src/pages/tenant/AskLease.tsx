import { useAppState } from '../../state/AppStateContext'
import { DEMO_TENANT_ID } from '../../data'
import { EmptyState } from '../../components/ui'
import { AskLeaseChat } from '../../components/AskLeaseChat'

export default function TenantAskLease() {
  const { getLeaseForTenant } = useAppState()
  const lease = getLeaseForTenant(DEMO_TENANT_ID)

  if (!lease) {
    return <EmptyState title="No lease on file" description="We couldn't find a lease for your account." />
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Ask my lease</h1>
        <p className="mt-1 text-sm text-muted">Pick a question, or ask your property manager about anything else.</p>
      </div>
      <AskLeaseChat lease={lease} />
    </div>
  )
}
