import type { ObligationStatus } from '../types'

export const OBLIGATION_STEPS: ObligationStatus[] = ['Flagged', 'Confirmed', 'Tenant notified', 'Proof uploaded', 'Closed']

export function obligationStepIndex(status: ObligationStatus): number {
  return OBLIGATION_STEPS.indexOf(status)
}
