import type { Charge } from '../types'

const LATE_RULE = '5% after the 5th, §4.5'

function charge(
  id: string,
  tenantId: string,
  propertyId: string,
  baseRent: number,
  camEstimate: number,
  status: Charge['status'],
  paidOverride?: number,
): Charge {
  const total = baseRent + camEstimate
  const paidAmount = paidOverride ?? (status === 'Paid' ? total : status === 'Partial' ? Math.round(total * 0.6) : 0)
  return {
    id,
    tenantId,
    propertyId,
    month: 'January 2027',
    baseRent,
    camEstimate,
    total,
    paidAmount,
    status,
    lateFeeRule: status === 'Late' || status === 'Partial' ? LATE_RULE : undefined,
  }
}

export const initialCharges: Charge[] = [
  charge('chg-canyon-coffee', 't-canyon-coffee', 'prop-riverwoods', 4965, 745, 'Paid'),
  charge('chg-alpine-print', 't-alpine-print', 'prop-riverwoods', 3420, 515, 'Paid'),
  charge('chg-sego-bakery', 't-sego-bakery', 'prop-riverwoods', 5210, 780, 'Paid'),
  charge('chg-mesa-yoga', 't-mesa-yoga', 'prop-riverwoods', 3100, 465, 'Paid'),
  charge('chg-oakleaf-florist', 't-oakleaf-florist', 'prop-riverwoods', 2680, 400, 'Paid'),
  charge('chg-wasatch-cycle', 't-wasatch-cycle', 'prop-riverwoods', 3850, 580, 'Late'),

  charge('chg-juniper-dental', 't-juniper-dental', 'prop-centerst', 6420, 965, 'Paid'),
  charge('chg-peak-tax', 't-peak-tax', 'prop-centerst', 2950, 0, 'Paid'),
  charge('chg-granite-pt', 't-granite-pt', 'prop-centerst', 5680, 850, 'Paid'),
  charge('chg-lumen-design', 't-lumen-design', 'prop-centerst', 3240, 0, 'Paid'),
  charge('chg-ridgeline-insurance', 't-ridgeline-insurance', 'prop-centerst', 2870, 0, 'Paid'),
  charge('chg-cottonwood-peds', 't-cottonwood-peds', 'prop-centerst', 6150, 925, 'Partial'),
  charge('chg-basin-analytics', 't-basin-analytics', 'prop-centerst', 3380, 0, 'Paid'),

  charge('chg-timp-tile', 't-timp-tile', 'prop-geneva', 7200, 1580, 'Paid'),
  charge('chg-quarry-climbing', 't-quarry-climbing', 'prop-geneva', 9400, 2445, 'Paid'),
  charge('chg-harbor-freightline', 't-harbor-freightline', 'prop-geneva', 6800, 1225, 'Late'),
  charge('chg-summit-kids', 't-summit-kids', 'prop-geneva', 5950, 950, 'Paid'),
  charge('chg-bridger-fitness', 't-bridger-fitness', 'prop-geneva', 8100, 1620, 'Paid'),
]
