import type { ClauseRef, Lease } from '../types'
import { formatLongDate } from './dates'
import { formatCurrency } from './format'

export interface AskLeaseQuestion {
  id: string
  question: string
}

/** The 5 suggested questions shown as chips, on both the manager and tenant "Ask this lease" screens. */
export const ASK_LEASE_QUESTIONS: AskLeaseQuestion[] = [
  { id: 'hvac', question: 'Who repairs the HVAC?' },
  { id: 'sublet', question: 'Can they sublet?' },
  { id: 'renewal', question: 'When is the renewal notice due?' },
  { id: 'cam', question: "What's their share of CAM?" },
  { id: 'insurance', question: 'What insurance do they need?' },
]

function findClause(lease: Lease, section: string): ClauseRef {
  return lease.clauses.find((c) => c.section === section) ?? { section, text: 'This clause was not found in the lease text.' }
}

function renewalNoticeDate(lease: Lease): string {
  const end = new Date(`${lease.endDate}T00:00:00`)
  end.setDate(end.getDate() - lease.renewalNoticeDays)
  return end.toISOString().slice(0, 10)
}

/** Canned, clause-cited answers for the 5 fixed suggested questions — a deliberate stand-in for a real Q&A model. */
export function answerLeaseQuestion(lease: Lease, questionId: string): { text: string; clause: ClauseRef } | null {
  switch (questionId) {
    case 'hvac': {
      const entry = lease.whoFixesWhat.find((w) => w.system === 'HVAC repair')
      if (!entry) return null
      const who =
        entry.responsible === 'Landlord'
          ? 'The landlord handles'
          : entry.responsible === 'Tenant'
            ? 'The tenant handles'
            : 'Responsibility is shared for'
      return { text: `${who} HVAC repairs under this lease.`, clause: entry.clause }
    }
    case 'sublet': {
      return {
        text: "Only with the landlord's prior written consent, which the lease says can't be unreasonably withheld.",
        clause: findClause(lease, '§11.3'),
      }
    }
    case 'renewal': {
      if (lease.renewalOptionYears <= 0) {
        return { text: 'This lease has no renewal option — it simply ends on the stated term date.', clause: findClause(lease, '§6.3') }
      }
      const due = renewalNoticeDate(lease)
      return {
        text: `Notice is due by ${formatLongDate(due)} — ${lease.renewalNoticeDays} days before the lease ends on ${formatLongDate(lease.endDate)}.`,
        clause: findClause(lease, '§6.3'),
      }
    }
    case 'cam': {
      return {
        text: `Their pro-rata share of CAM, taxes, and insurance is ${lease.proRataSharePct}%.`,
        clause: findClause(lease, '§5.2'),
      }
    }
    case 'insurance': {
      const additionalInsured = lease.insurance.additionalInsuredRequired
        ? ' and must name the landlord as an additional insured'
        : ''
      return {
        text: `General liability coverage of at least ${formatCurrency(lease.insurance.generalLiabilityPerOccurrence)} per occurrence${additionalInsured}.`,
        clause: findClause(lease, '§7.2'),
      }
    }
    default:
      return null
  }
}
