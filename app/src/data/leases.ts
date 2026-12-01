import type { Lease, LeaseType, Responsible, WhoFixesWhatEntry, Amendment } from '../types'

interface LeaseConfig {
  id: string
  tenantId: string
  propertyId: string
  type: LeaseType
  startDate: string
  endDate: string
  baseRentMonthly: number
  annualIncreasePct: number
  proRataSharePct: number
  renewalOptionYears: number
  renewalNoticeDays: number
  generalLiability: number
  additionalInsuredRequired: boolean
  hvacResponsible: Responsible
  roofStructureResponsible: Responsible
  plumbingElectricalResponsible: Responsible
  parkingSignageResponsible: Responsible
  glassResponsible: Responsible
  amendments?: Amendment[]
  extraClauseNote?: string
}

function makeLease(cfg: LeaseConfig): Lease {
  const whoFixesWhat: WhoFixesWhatEntry[] = [
    {
      system: 'Roof',
      responsible: cfg.roofStructureResponsible,
      clause: { section: '§9.4', text: `Landlord shall maintain, repair, and replace the roof, roof membrane, and structural elements of the building in which the Premises are located, at Landlord's sole cost, except for damage caused by Tenant's negligence or alterations.` },
    },
    {
      system: 'Structure',
      responsible: cfg.roofStructureResponsible,
      clause: { section: '§9.4', text: `Landlord shall maintain the foundation, exterior walls, and load-bearing structural components of the building in good repair throughout the Term.` },
    },
    {
      system: 'HVAC repair',
      responsible: cfg.hvacResponsible,
      clause:
        cfg.hvacResponsible === 'Landlord'
          ? { section: '§9.4', text: `Landlord shall repair and, if necessary, replace the heating, ventilating, and air conditioning ("HVAC") system serving the Premises, provided that repairs required due to Tenant's misuse shall be at Tenant's expense.` }
          : { section: '§9.5', text: `Tenant shall be responsible, at Tenant's sole cost and expense, for the repair and replacement of the HVAC system serving the Premises, including all parts and labor.` },
    },
    {
      system: 'HVAC filters and service',
      responsible: 'Tenant',
      clause: { section: '§9.6', text: `Tenant shall, at Tenant's expense, maintain a preventive maintenance service contract for the HVAC system serving the Premises, with service performed no less than twice annually, and shall provide Landlord a copy of such contract upon request.` },
    },
    {
      system: 'Plumbing',
      responsible: cfg.plumbingElectricalResponsible,
      clause: { section: '§9.5', text: `${cfg.plumbingElectricalResponsible === 'Tenant' ? 'Tenant' : 'Landlord'} shall maintain and repair all plumbing fixtures and lines located within and exclusively serving the Premises, excluding base building supply and waste lines, which remain Landlord's responsibility.` },
    },
    {
      system: 'Electrical',
      responsible: cfg.plumbingElectricalResponsible,
      clause: { section: '§9.5', text: `${cfg.plumbingElectricalResponsible === 'Tenant' ? 'Tenant' : 'Landlord'} shall maintain and repair all electrical fixtures, outlets, and wiring located within the Premises beyond the main electrical panel, which Landlord shall maintain.` },
    },
    {
      system: 'Parking lot',
      responsible: cfg.parkingSignageResponsible,
      clause: { section: '§9.4', text: `Landlord shall maintain, repair, restripe, and resurface the common parking areas serving the Property, the cost of which shall be included in Common Area Maintenance expenses.` },
    },
    {
      system: 'Signage',
      responsible: 'Tenant',
      clause: { section: '§10.1', text: `Tenant shall, at its own expense, install, maintain, and remove all exterior signage, subject to Landlord's prior written approval and compliance with the Property's sign criteria and applicable municipal code.` },
    },
    {
      system: 'Glass',
      responsible: cfg.glassResponsible,
      clause: { section: '§9.5', text: `${cfg.glassResponsible === 'Tenant' ? 'Tenant' : 'Landlord'} shall be responsible for repair or replacement of all glass, including storefront glazing and doors, serving the Premises, except glass breakage caused by building settling, which shall remain Landlord's responsibility.` },
    },
  ]

  const clauses = [
    { section: '§3.1', text: `The term of this Lease shall commence on ${cfg.startDate} and expire on ${cfg.endDate} ("the Term"), unless sooner terminated or extended as provided herein.` },
    { section: '§4.1', text: `Tenant shall pay Landlord Base Rent of $${cfg.baseRentMonthly.toLocaleString('en-US')} per month, payable in advance on the first day of each calendar month, without deduction or setoff.` },
    { section: '§4.5', text: `If Tenant fails to pay any installment of Rent within five (5) days after its due date, Tenant shall pay a late charge equal to five percent (5%) of the overdue amount, in addition to interest accruing at the rate of 1.5% per month.` },
    { section: '§4.8', text: `Commencing on the first anniversary of the Commencement Date, and each anniversary thereafter, Base Rent shall increase by ${cfg.annualIncreasePct}% over the Base Rent in effect for the immediately preceding year.` },
    { section: '§5.2', text: `Tenant shall pay, as Additional Rent, Tenant's Pro Rata Share of ${cfg.proRataSharePct}% of Common Area Maintenance expenses, real property taxes, and insurance premiums for the Property, reconciled annually per Section 12.1.` },
    cfg.renewalOptionYears > 0
      ? { section: '§6.3', text: `Provided Tenant is not in default, Tenant shall have one (1) option to renew this Lease for an additional term of ${cfg.renewalOptionYears} year(s), exercisable by written notice to Landlord no later than ${cfg.renewalNoticeDays} days prior to the expiration of the then-current Term.` }
      : { section: '§6.3', text: `This Lease includes no option to renew. Tenant must vacate the Premises on or before the expiration of the Term unless a new lease is executed.` },
    { section: '§7.2', text: `Tenant shall maintain, at its sole cost, commercial general liability insurance with limits of not less than $${cfg.generalLiability.toLocaleString('en-US')} per occurrence, covering the Premises and Tenant's use thereof.` },
    { section: '§8.2', text: `Tenant shall deliver to Landlord, prior to occupancy and annually thereafter no later than the policy renewal date, a certificate of insurance evidencing the coverage required under Section 7.2${cfg.additionalInsuredRequired ? `, naming Landlord, its property manager, and its lender (if any) as additional insureds` : ''}.` },
    { section: '§11.3', text: `Tenant shall not assign this Lease or sublet the Premises, in whole or in part, without Landlord's prior written consent, which shall not be unreasonably withheld.` },
    { section: '§12.1', text: `Within ninety (90) days following the end of each calendar year, Landlord shall deliver to Tenant a statement reconciling estimated and actual Common Area Maintenance expenses for the preceding year.` },
  ]

  if (cfg.extraClauseNote) {
    clauses.push({ section: '§14.2', text: cfg.extraClauseNote })
  }

  return {
    id: cfg.id,
    tenantId: cfg.tenantId,
    propertyId: cfg.propertyId,
    type: cfg.type,
    startDate: cfg.startDate,
    endDate: cfg.endDate,
    baseRentMonthly: cfg.baseRentMonthly,
    annualIncreasePct: cfg.annualIncreasePct,
    proRataSharePct: cfg.proRataSharePct,
    renewalOptionYears: cfg.renewalOptionYears,
    renewalNoticeDays: cfg.renewalNoticeDays,
    insurance: {
      generalLiabilityPerOccurrence: cfg.generalLiability,
      additionalInsuredRequired: cfg.additionalInsuredRequired,
      expirationRule: 'Coverage must remain in force through the end of the current Lease year.',
    },
    whoFixesWhat,
    clauses,
    amendments: cfg.amendments ?? [],
  }
}

export const leases: Lease[] = [
  makeLease({
    id: 'lease-canyon-coffee', tenantId: 't-canyon-coffee', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2024-03-01', endDate: '2029-02-28', baseRentMonthly: 4965, annualIncreasePct: 3, proRataSharePct: 11,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Tenant',
  }),
  makeLease({
    id: 'lease-alpine-print', tenantId: 't-alpine-print', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2023-06-01', endDate: '2028-05-31', baseRentMonthly: 3420, annualIncreasePct: 3, proRataSharePct: 9,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Tenant',
    extraClauseNote: 'Tenant shall deliver to Landlord a CAM reconciliation acknowledgment within thirty (30) days of receipt of the annual statement described in Section 12.1.',
  }),
  makeLease({
    id: 'lease-sego-bakery', tenantId: 't-sego-bakery', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2025-01-15', endDate: '2030-01-14', baseRentMonthly: 5210, annualIncreasePct: 3.5, proRataSharePct: 12,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Tenant', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Tenant',
    extraClauseNote: 'Tenant shall maintain a Type I grease exhaust hood and associated fire suppression system in accordance with applicable fire code, with service no less than twice annually.',
  }),
  makeLease({
    id: 'lease-mesa-yoga', tenantId: 't-mesa-yoga', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2024-09-01', endDate: '2027-08-31', baseRentMonthly: 3100, annualIncreasePct: 3, proRataSharePct: 8,
    renewalOptionYears: 3, renewalNoticeDays: 120, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
    extraClauseNote: 'Tenant acknowledges the elevated liability limit required under Section 7.2 reflects the group fitness use of the Premises.',
  }),
  makeLease({
    id: 'lease-oakleaf-florist', tenantId: 't-oakleaf-florist', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2022-11-01', endDate: '2027-10-31', baseRentMonthly: 2680, annualIncreasePct: 3, proRataSharePct: 7,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Tenant',
  }),
  makeLease({
    id: 'lease-wasatch-cycle', tenantId: 't-wasatch-cycle', propertyId: 'prop-riverwoods', type: 'NNN',
    startDate: '2023-02-01', endDate: '2028-01-31', baseRentMonthly: 3850, annualIncreasePct: 3, proRataSharePct: 9,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Tenant',
  }),

  makeLease({
    id: 'lease-juniper-dental', tenantId: 't-juniper-dental', propertyId: 'prop-centerst', type: 'NNN',
    startDate: '2023-04-01', endDate: '2028-03-31', baseRentMonthly: 6420, annualIncreasePct: 3, proRataSharePct: 10,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
    extraClauseNote: 'Due to the medical use of the Premises, Tenant shall maintain professional liability insurance in addition to the commercial general liability coverage required under Section 7.2.',
  }),
  makeLease({
    id: 'lease-peak-tax', tenantId: 't-peak-tax', propertyId: 'prop-centerst', type: 'Gross',
    startDate: '2024-02-01', endDate: '2027-04-30', baseRentMonthly: 2950, annualIncreasePct: 3, proRataSharePct: 6,
    renewalOptionYears: 3, renewalNoticeDays: 90, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
  }),
  makeLease({
    id: 'lease-granite-pt', tenantId: 't-granite-pt', propertyId: 'prop-centerst', type: 'NNN',
    startDate: '2023-08-01', endDate: '2028-07-31', baseRentMonthly: 5680, annualIncreasePct: 3, proRataSharePct: 11,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
  }),
  makeLease({
    id: 'lease-lumen-design', tenantId: 't-lumen-design', propertyId: 'prop-centerst', type: 'Gross',
    startDate: '2024-10-01', endDate: '2027-09-30', baseRentMonthly: 3240, annualIncreasePct: 2.5, proRataSharePct: 6,
    renewalOptionYears: 3, renewalNoticeDays: 90, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
  }),
  makeLease({
    id: 'lease-ridgeline-insurance', tenantId: 't-ridgeline-insurance', propertyId: 'prop-centerst', type: 'Gross',
    startDate: '2022-05-01', endDate: '2027-04-30', baseRentMonthly: 2870, annualIncreasePct: 2.5, proRataSharePct: 5,
    renewalOptionYears: 3, renewalNoticeDays: 90, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
  }),
  makeLease({
    id: 'lease-cottonwood-peds', tenantId: 't-cottonwood-peds', propertyId: 'prop-centerst', type: 'NNN',
    startDate: '2023-11-01', endDate: '2028-10-31', baseRentMonthly: 6150, annualIncreasePct: 3, proRataSharePct: 10,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
    extraClauseNote: 'Tenant is responsible for maintenance of plumbing fixtures installed specifically for pediatric exam rooms, including sinks added beyond the base building standard.',
  }),
  makeLease({
    id: 'lease-basin-analytics', tenantId: 't-basin-analytics', propertyId: 'prop-centerst', type: 'Gross',
    startDate: '2025-03-01', endDate: '2028-02-28', baseRentMonthly: 3380, annualIncreasePct: 2.5, proRataSharePct: 6,
    renewalOptionYears: 3, renewalNoticeDays: 90, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Landlord', parkingSignageResponsible: 'Landlord', glassResponsible: 'Landlord',
  }),

  makeLease({
    id: 'lease-timp-tile', tenantId: 't-timp-tile', propertyId: 'prop-geneva', type: 'NNN',
    startDate: '2022-07-01', endDate: '2029-06-30', baseRentMonthly: 7200, annualIncreasePct: 3, proRataSharePct: 22,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Tenant', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Tenant', glassResponsible: 'Tenant',
    extraClauseNote: 'Tenant shall maintain the warehouse loading dock levelers and dock doors in good operating condition, excluding structural failure of the dock itself.',
  }),
  makeLease({
    id: 'lease-quarry-climbing', tenantId: 't-quarry-climbing', propertyId: 'prop-geneva', type: 'NNN',
    startDate: '2024-01-15', endDate: '2031-01-14', baseRentMonthly: 9400, annualIncreasePct: 3, proRataSharePct: 26,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Tenant', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Tenant', glassResponsible: 'Tenant',
    extraClauseNote: 'Tenant shall maintain, at its sole cost, all climbing structures, anchors, and safety equipment installed within the Premises in accordance with manufacturer and industry safety standards.',
  }),
  makeLease({
    id: 'lease-harbor-freightline', tenantId: 't-harbor-freightline', propertyId: 'prop-geneva', type: 'NNN',
    startDate: '2021-09-01', endDate: '2026-08-31', baseRentMonthly: 6800, annualIncreasePct: 3, proRataSharePct: 18,
    renewalOptionYears: 0, renewalNoticeDays: 0, generalLiability: 1000000, additionalInsuredRequired: true,
    hvacResponsible: 'Tenant', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Tenant', glassResponsible: 'Tenant',
    extraClauseNote: 'This Lease expired by its terms on August 31, 2026. Tenant has continued in occupancy as a month-to-month tenant under Section 16.1 pending execution of a renewal lease.',
  }),
  makeLease({
    id: 'lease-summit-kids', tenantId: 't-summit-kids', propertyId: 'prop-geneva', type: 'NNN',
    startDate: '2023-08-15', endDate: '2028-08-14', baseRentMonthly: 5950, annualIncreasePct: 3, proRataSharePct: 16,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Landlord', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Tenant', glassResponsible: 'Tenant',
    extraClauseNote: 'Tenant shall maintain all required state childcare licensing documentation on-site and provide copies to Landlord upon renewal.',
  }),
  makeLease({
    id: 'lease-bridger-fitness', tenantId: 't-bridger-fitness', propertyId: 'prop-geneva', type: 'NNN',
    startDate: '2022-07-29', endDate: '2027-07-28', baseRentMonthly: 8100, annualIncreasePct: 3, proRataSharePct: 20,
    renewalOptionYears: 5, renewalNoticeDays: 180, generalLiability: 2000000, additionalInsuredRequired: true,
    hvacResponsible: 'Tenant', roofStructureResponsible: 'Landlord', plumbingElectricalResponsible: 'Tenant', parkingSignageResponsible: 'Tenant', glassResponsible: 'Tenant',
    amendments: [
      { id: 'amd-bridger-1', summary: "Amendment 1 changes the annual rent increase from 3% to 2.5%, effective the Lease's third anniversary, in exchange for Tenant extending the initial Term by one year.", effectiveDate: '2025-07-29' },
    ],
  }),
]

export function leaseById(id: string): Lease | undefined {
  return leases.find((l) => l.id === id)
}

export function leaseForTenant(tenantId: string): Lease | undefined {
  return leases.find((l) => l.tenantId === tenantId)
}
