export type PropertyType = 'Retail' | 'Office' | 'Flex/Industrial'

export interface Property {
  id: string
  name: string
  city: string
  type: PropertyType
  suiteCount: number
}

export interface Tenant {
  id: string
  name: string
  propertyId: string
  suite: string
  contactName: string
  contactEmail: string
  contactPhone: string
}

export interface ClauseRef {
  section: string
  text: string
}

export type Responsible = 'Landlord' | 'Tenant' | 'Shared' | 'Not stated'

export interface WhoFixesWhatEntry {
  system: string
  responsible: Responsible
  clause: ClauseRef
}

export interface Amendment {
  id: string
  summary: string
  effectiveDate: string
}

export interface InsuranceRequirement {
  generalLiabilityPerOccurrence: number
  additionalInsuredRequired: boolean
  expirationRule: string
}

export type LeaseType = 'NNN' | 'Gross'

export interface Lease {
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
  insurance: InsuranceRequirement
  whoFixesWhat: WhoFixesWhatEntry[]
  clauses: ClauseRef[]
  amendments: Amendment[]
}

export type ObligationType =
  | 'Insurance'
  | 'Maintenance service'
  | 'Notice deadline'
  | 'CAM statement'
  | 'Rent increase'

export type ObligationStatus =
  | 'Flagged'
  | 'Confirmed'
  | 'Tenant notified'
  | 'Proof uploaded'
  | 'Closed'

export interface CoiCheckItem {
  label: string
  result: 'pass' | 'fail'
}

export interface Obligation {
  id: string
  type: ObligationType
  tenantId: string
  propertyId: string
  leaseId: string
  title: string
  description: string
  dueDate: string
  status: ObligationStatus
  clause: ClauseRef
  coiCheck?: CoiCheckItem[]
  uploadedFileName?: string
}

export type MaintenanceCategory =
  | 'HVAC'
  | 'Plumbing'
  | 'Electrical'
  | 'Roofing'
  | 'Landscaping'
  | 'General'

export type RequestDecision = 'Landlord' | 'Tenant' | 'Needs review'

export type RequestStatus =
  | 'New'
  | 'Needs decision'
  | 'Assigned'
  | 'Waiting on tenant'
  | 'Done'

export interface RequestNote {
  author: string
  text: string
  date: string
}

export interface MaintenanceRequest {
  id: string
  tenantId: string
  propertyId: string
  leaseId: string
  category: MaintenanceCategory
  description: string
  urgency: 'Low' | 'Medium' | 'High'
  accessTime: string
  status: RequestStatus
  decision: RequestDecision
  clause: ClauseRef
  vendorId?: string
  notes: RequestNote[]
  createdDate: string
}

export type VendorTrade =
  | 'HVAC'
  | 'Plumbing'
  | 'Electrical'
  | 'Roofing'
  | 'Landscaping & snow'
  | 'General'

export interface Vendor {
  id: string
  name: string
  trade: VendorTrade
  pastJobsCount: number
}

export type ChargeStatus = 'Paid' | 'Partial' | 'Late'

export interface Charge {
  id: string
  tenantId: string
  propertyId: string
  month: string
  baseRent: number
  camEstimate: number
  total: number
  paidAmount: number
  status: ChargeStatus
  lateFeeRule?: string
}

export interface Message {
  id: string
  tenantId: string
  from: 'tenant' | 'manager'
  text: string
  date: string
}

export type Role = 'manager' | 'tenant'
