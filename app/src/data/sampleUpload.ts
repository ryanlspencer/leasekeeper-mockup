import type { Lease, Obligation, WhoFixesWhatEntry, ClauseRef, Amendment } from '../types'

/**
 * Self-contained sample lease used by the Upload flow's "Use sample lease" button.
 *
 * This tenant ("Zion Veterinary Clinic") is intentionally NOT in src/data/tenants.ts —
 * it's a new lease being onboarded during the demo. Because tenantById() would throw
 * for an id outside that table, the lease's display name and suite are carried
 * alongside the Lease object below (tenantName / suite) so this screen's own UI can
 * render them without ever calling tenantById() on an unknown id.
 */

export const SAMPLE_LEASE_ID = 'lease-zion-vet'
export const SAMPLE_TENANT_ID = 'sample-zion-vet'
export const SAMPLE_PROPERTY_ID = 'prop-riverwoods'
export const SAMPLE_TENANT_NAME = 'Zion Veterinary Clinic'
export const SAMPLE_SUITE = '107'

const SAMPLE_AMENDMENT: Amendment = {
  id: 'amd-zion-vet-1',
  summary: "Amendment 1 changes the annual rent increase from 3% to 2.5%, effective the Lease's first anniversary, in exchange for Tenant installing a dedicated animal-waste disposal line at its own expense.",
  effectiveDate: '2028-02-01',
}

function buildWhoFixesWhat(): WhoFixesWhatEntry[] {
  return [
    {
      system: 'Roof',
      responsible: 'Landlord',
      clause: { section: '§9.4', text: `Landlord shall maintain, repair, and replace the roof, roof membrane, and structural elements of the building in which the Premises are located, at Landlord's sole cost, except for damage caused by Tenant's negligence or alterations.` },
    },
    {
      system: 'Structure',
      responsible: 'Landlord',
      clause: { section: '§9.4', text: `Landlord shall maintain the foundation, exterior walls, and load-bearing structural components of the building in good repair throughout the Term.` },
    },
    {
      system: 'HVAC repair',
      responsible: 'Tenant',
      clause: { section: '§9.5', text: `Tenant shall be responsible, at Tenant's sole cost and expense, for the repair and replacement of the HVAC system serving the Premises, including all parts and labor, given the Premises' use for veterinary care and the associated ventilation requirements.` },
    },
    {
      system: 'HVAC filters and service',
      responsible: 'Tenant',
      clause: { section: '§9.6', text: `Tenant shall, at Tenant's expense, maintain a preventive maintenance service contract for the HVAC system serving the Premises, with service performed no less than four (4) times annually given the Premises' medical and animal-care use, and shall provide Landlord a copy of such contract upon request.` },
    },
    {
      system: 'Plumbing',
      responsible: 'Tenant',
      clause: { section: '§9.5', text: `Tenant shall maintain and repair all plumbing fixtures and lines located within and exclusively serving the Premises, including fixtures installed for veterinary treatment and bathing areas, excluding base building supply and waste lines, which remain Landlord's responsibility.` },
    },
    {
      system: 'Electrical',
      responsible: 'Tenant',
      clause: { section: '§9.5', text: `Tenant shall maintain and repair all electrical fixtures, outlets, and wiring located within the Premises beyond the main electrical panel, which Landlord shall maintain.` },
    },
    {
      system: 'Parking lot',
      responsible: 'Landlord',
      clause: { section: '§9.4', text: `Landlord shall maintain, repair, restripe, and resurface the common parking areas serving the Property, the cost of which shall be included in Common Area Maintenance expenses.` },
    },
    {
      system: 'Signage',
      responsible: 'Tenant',
      clause: { section: '§10.1', text: `Tenant shall, at its own expense, install, maintain, and remove all exterior signage, subject to Landlord's prior written approval and compliance with the Property's sign criteria and applicable municipal code.` },
    },
    {
      system: 'Glass',
      responsible: 'Tenant',
      clause: { section: '§9.5', text: `Tenant shall be responsible for repair or replacement of all glass, including storefront glazing and doors, serving the Premises, except glass breakage caused by building settling, which shall remain Landlord's responsibility.` },
    },
  ]
}

function buildClauses(annualIncreasePct: number): ClauseRef[] {
  const startDate = '2027-02-01'
  const endDate = '2032-01-31'
  const baseRentMonthly = 4280
  const proRataSharePct = 10
  const renewalOptionYears = 5
  const renewalNoticeDays = 180
  const generalLiability = 2000000

  return [
    { section: '§3.1', text: `The term of this Lease shall commence on ${startDate} and expire on ${endDate} ("the Term"), unless sooner terminated or extended as provided herein.` },
    { section: '§4.1', text: `Tenant shall pay Landlord Base Rent of $${baseRentMonthly.toLocaleString('en-US')} per month, payable in advance on the first day of each calendar month, without deduction or setoff.` },
    { section: '§4.5', text: `If Tenant fails to pay any installment of Rent within five (5) days after its due date, Tenant shall pay a late charge equal to five percent (5%) of the overdue amount, in addition to interest accruing at the rate of 1.5% per month.` },
    { section: '§4.8', text: `Commencing on the first anniversary of the Commencement Date, and each anniversary thereafter, Base Rent shall increase by ${annualIncreasePct}% over the Base Rent in effect for the immediately preceding year.` },
    { section: '§5.2', text: `Tenant shall pay, as Additional Rent, Tenant's Pro Rata Share of ${proRataSharePct}% of Common Area Maintenance expenses, real property taxes, and insurance premiums for the Property, reconciled annually per Section 12.1.` },
    { section: '§6.3', text: `Provided Tenant is not in default, Tenant shall have one (1) option to renew this Lease for an additional term of ${renewalOptionYears} year(s), exercisable by written notice to Landlord no later than ${renewalNoticeDays} days prior to the expiration of the then-current Term.` },
    { section: '§7.2', text: `Tenant shall maintain, at its sole cost, commercial general liability insurance with limits of not less than $${generalLiability.toLocaleString('en-US')} per occurrence, covering the Premises and Tenant's use thereof, including veterinary and animal-care liability.` },
    { section: '§8.2', text: `Tenant shall deliver to Landlord, prior to occupancy and annually thereafter no later than the policy renewal date, a certificate of insurance evidencing the coverage required under Section 7.2, naming Landlord, its property manager, and its lender (if any) as additional insureds.` },
    { section: '§9.4', text: `Landlord shall maintain, repair, and replace the roof, structural elements, and parking areas of the building, the cost of certain items being includable in Common Area Maintenance expenses as provided elsewhere in this Lease.` },
    { section: '§11.3', text: `Tenant shall not assign this Lease or sublet the Premises, in whole or in part, without Landlord's prior written consent, which shall not be unreasonably withheld.` },
    { section: '§12.1', text: `Within ninety (90) days following the end of each calendar year, Landlord shall deliver to Tenant a statement reconciling estimated and actual Common Area Maintenance expenses for the preceding year.` },
    { section: '§14.2', text: `Tenant shall maintain all required state veterinary licensing and controlled-substance storage documentation on-site and provide copies to Landlord upon request.` },
  ]
}

/**
 * Builds the sample lease + its derived obligations for the Upload flow demo.
 * tenantName/suite are returned alongside the Lease so UI can render this
 * not-yet-in-tenants-table tenant without calling tenantById().
 */
export function buildSampleLease(): {
  lease: Lease
  obligations: Obligation[]
  tenantName: string
  suite: string
} {
  const annualIncreasePct = 3 // pre-amendment figure; Amendment 1 proposes 2.5%

  const lease: Lease = {
    id: SAMPLE_LEASE_ID,
    tenantId: SAMPLE_TENANT_ID,
    propertyId: SAMPLE_PROPERTY_ID,
    type: 'NNN',
    startDate: '2027-02-01',
    endDate: '2032-01-31',
    baseRentMonthly: 4280,
    annualIncreasePct,
    proRataSharePct: 10,
    renewalOptionYears: 5,
    renewalNoticeDays: 180,
    insurance: {
      generalLiabilityPerOccurrence: 2000000,
      additionalInsuredRequired: true,
      expirationRule: 'Coverage must remain in force through the end of the current Lease year.',
    },
    whoFixesWhat: buildWhoFixesWhat(),
    clauses: buildClauses(annualIncreasePct),
    amendments: [SAMPLE_AMENDMENT],
  }

  const obligations: Obligation[] = [
    {
      id: `ob-${SAMPLE_LEASE_ID}-coi`,
      type: 'Insurance',
      tenantId: SAMPLE_TENANT_ID,
      propertyId: SAMPLE_PROPERTY_ID,
      leaseId: SAMPLE_LEASE_ID,
      title: 'Certificate of insurance',
      description: `${SAMPLE_TENANT_NAME}'s first certificate of insurance is due before occupancy begins.`,
      dueDate: '2027-01-25',
      status: 'Flagged',
      clause: { section: '§8.2', text: `Tenant shall deliver to Landlord, prior to occupancy and annually thereafter no later than the policy renewal date, a certificate of insurance evidencing the coverage required under Section 7.2, naming Landlord, its property manager, and its lender (if any) as additional insureds.` },
    },
    {
      id: `ob-${SAMPLE_LEASE_ID}-hvac`,
      type: 'Maintenance service',
      tenantId: SAMPLE_TENANT_ID,
      propertyId: SAMPLE_PROPERTY_ID,
      leaseId: SAMPLE_LEASE_ID,
      title: 'HVAC service contract on file',
      description: `Confirm ${SAMPLE_TENANT_NAME} has a quarterly HVAC preventive maintenance contract in place as required for veterinary use.`,
      dueDate: '2027-02-15',
      status: 'Flagged',
      clause: { section: '§9.6', text: `Tenant shall, at Tenant's expense, maintain a preventive maintenance service contract for the HVAC system serving the Premises, with service performed no less than four (4) times annually given the Premises' medical and animal-care use, and shall provide Landlord a copy of such contract upon request.` },
    },
  ]

  return { lease, obligations, tenantName: SAMPLE_TENANT_NAME, suite: SAMPLE_SUITE }
}
