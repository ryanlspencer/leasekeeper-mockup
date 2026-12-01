import type { ClauseRef, Lease, ObligationStatus, Responsible } from '../../../types'
import type { Tone } from '../../ui'
import { tenantById } from '../../../data'
import { SAMPLE_TENANT_ID, SAMPLE_TENANT_NAME, SAMPLE_SUITE } from '../../../data/sampleUpload'

/**
 * Resolves a tenant display name + suite without assuming tenantById() will
 * succeed — the sample "Use sample lease" tenant isn't in src/data/tenants.ts,
 * but its id can show up on obligations anywhere they're looked up by tenantId
 * (Today, Obligations, Charges) once that lease has been saved.
 */
export function tenantDisplayById(tenantId: string): { name: string; suite: string } {
  if (tenantId === SAMPLE_TENANT_ID) {
    return { name: SAMPLE_TENANT_NAME, suite: SAMPLE_SUITE }
  }
  try {
    const t = tenantById(tenantId)
    return { name: t.name, suite: t.suite }
  } catch {
    return { name: tenantId, suite: '—' }
  }
}

export function tenantDisplayForLease(lease: Lease): { name: string; suite: string } {
  return tenantDisplayById(lease.tenantId)
}

export function responsibleTone(responsible: Responsible): Tone {
  switch (responsible) {
    case 'Landlord':
      return 'blue'
    case 'Tenant':
      return 'sage'
    case 'Shared':
      return 'amber'
    default:
      return 'neutral'
  }
}

export function obligationStatusTone(status: ObligationStatus): Tone {
  switch (status) {
    case 'Flagged':
      return 'amber'
    case 'Confirmed':
      return 'blue'
    case 'Tenant notified':
      return 'blue'
    case 'Proof uploaded':
      return 'blue'
    case 'Closed':
      return 'sage'
    default:
      return 'neutral'
  }
}

function sectionNumber(section: string): number {
  const match = section.match(/([\d.]+)/)
  return match ? parseFloat(match[1]) : 0
}

/**
 * Every clause referenced anywhere in a lease — its own clause list plus the
 * clauses cited from "who fixes what" — deduplicated by section and sorted,
 * so the mock PDF viewer has an anchor for every clause chip shown anywhere
 * on the lease detail page.
 */
export function allLeaseClauses(lease: Lease): ClauseRef[] {
  const bySection = new Map<string, ClauseRef>()
  for (const c of lease.clauses) bySection.set(c.section, c)
  for (const w of lease.whoFixesWhat) if (!bySection.has(w.clause.section)) bySection.set(w.clause.section, w.clause)
  return [...bySection.values()].sort((a, b) => sectionNumber(a.section) - sectionNumber(b.section))
}

/** Sanitizes a clause section like "§9.4" into a usable DOM id, e.g. "clause-section-9-4". */
export function clauseElementId(section: string): string {
  const cleaned = section
    .replace(/§/g, 'section-')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
  return `clause-${cleaned}`
}
