import type { Vendor } from '../types'

export const vendors: Vendor[] = [
  { id: 'v-wasatch-mech', name: 'Wasatch Mechanical', trade: 'HVAC', pastJobsCount: 24 },
  { id: 'v-timp-plumbing', name: 'Timp Valley Plumbing', trade: 'Plumbing', pastJobsCount: 31 },
  { id: 'v-bonneville-electric', name: 'Bonneville Electric', trade: 'Electrical', pastJobsCount: 18 },
  { id: 'v-summit-roofing', name: 'Summit Roofing Co.', trade: 'Roofing', pastJobsCount: 9 },
  { id: 'v-evergreen-landscape', name: 'Evergreen Landscape & Snow', trade: 'Landscaping & snow', pastJobsCount: 42 },
  { id: 'v-allstate-facilities', name: 'Allstate Facilities Group', trade: 'General', pastJobsCount: 15 },
]

export function vendorById(id: string): Vendor | undefined {
  return vendors.find((v) => v.id === id)
}

export function vendorsForTrade(trade: Vendor['trade']): Vendor[] {
  return vendors.filter((v) => v.trade === trade)
}
