import type { Tenant } from '../types'

export const tenants: Tenant[] = [
  // Riverwoods Plaza (Retail)
  { id: 't-canyon-coffee', name: 'Canyon Coffee Co.', propertyId: 'prop-riverwoods', suite: '101', contactName: 'Marcus Dean', contactEmail: 'marcus@canyoncoffeeco.com', contactPhone: '(385) 555-0114' },
  { id: 't-alpine-print', name: 'Alpine Print & Ship', propertyId: 'prop-riverwoods', suite: '102', contactName: 'Renee Oduya', contactEmail: 'renee@alpineprintship.com', contactPhone: '(385) 555-0122' },
  { id: 't-sego-bakery', name: 'Sego Bakery', propertyId: 'prop-riverwoods', suite: '103', contactName: 'Hannah Voss', contactEmail: 'hannah@segobakery.com', contactPhone: '(385) 555-0133' },
  { id: 't-mesa-yoga', name: 'Mesa Yoga Studio', propertyId: 'prop-riverwoods', suite: '104', contactName: 'Priya Nandan', contactEmail: 'priya@mesayogastudio.com', contactPhone: '(385) 555-0141' },
  { id: 't-oakleaf-florist', name: 'Oakleaf Florist', propertyId: 'prop-riverwoods', suite: '105', contactName: 'Colin Marsh', contactEmail: 'colin@oakleafflorist.com', contactPhone: '(385) 555-0159' },
  { id: 't-wasatch-cycle', name: 'Wasatch Cycle Works', propertyId: 'prop-riverwoods', suite: '106', contactName: 'Dmitri Volkov', contactEmail: 'dmitri@wasatchcycleworks.com', contactPhone: '(385) 555-0167' },

  // Center Street Offices (Office, incl. medical)
  { id: 't-juniper-dental', name: 'Juniper Dental', propertyId: 'prop-centerst', suite: '210', contactName: 'Dr. Amara Patel', contactEmail: 'amara@juniperdental.com', contactPhone: '(801) 555-0210' },
  { id: 't-peak-tax', name: 'Peak Tax Advisors', propertyId: 'prop-centerst', suite: '201', contactName: 'Walter Finch', contactEmail: 'walter@peaktaxadvisors.com', contactPhone: '(801) 555-0201' },
  { id: 't-granite-pt', name: 'Granite Physical Therapy', propertyId: 'prop-centerst', suite: '215', contactName: 'Stacy Lim', contactEmail: 'stacy@granitept.com', contactPhone: '(801) 555-0215' },
  { id: 't-lumen-design', name: 'Lumen Design Studio', propertyId: 'prop-centerst', suite: '205', contactName: 'Oscar Reyes', contactEmail: 'oscar@lumendesignstudio.com', contactPhone: '(801) 555-0205' },
  { id: 't-ridgeline-insurance', name: 'Ridgeline Insurance Agency', propertyId: 'prop-centerst', suite: '220', contactName: 'Nadia Brooks', contactEmail: 'nadia@ridgelineinsurance.com', contactPhone: '(801) 555-0220' },
  { id: 't-cottonwood-peds', name: 'Cottonwood Pediatrics', propertyId: 'prop-centerst', suite: '212', contactName: 'Dr. Felix Ortega', contactEmail: 'felix@cottonwoodpeds.com', contactPhone: '(801) 555-0212' },
  { id: 't-basin-analytics', name: 'Basin Analytics', propertyId: 'prop-centerst', suite: '208', contactName: 'Jules Tanaka', contactEmail: 'jules@basinanalytics.com', contactPhone: '(801) 555-0208' },

  // Geneva Road Flex (Flex/Industrial)
  { id: 't-timp-tile', name: 'Timpanogos Tile Supply', propertyId: 'prop-geneva', suite: 'A', contactName: 'Greg Holloway', contactEmail: 'greg@timptilesupply.com', contactPhone: '(801) 555-0301' },
  { id: 't-quarry-climbing', name: 'Quarry Climbing Gym', propertyId: 'prop-geneva', suite: 'B', contactName: 'Sasha Lindqvist', contactEmail: 'sasha@quarryclimbinggym.com', contactPhone: '(801) 555-0302' },
  { id: 't-harbor-freightline', name: 'Harbor Freightline Logistics', propertyId: 'prop-geneva', suite: 'C', contactName: 'Dennis Okafor', contactEmail: 'dennis@harborfreightline.com', contactPhone: '(801) 555-0303' },
  { id: 't-summit-kids', name: 'Summit Kids Learning Center', propertyId: 'prop-geneva', suite: 'D', contactName: 'Theresa Callum', contactEmail: 'theresa@summitkidslearning.com', contactPhone: '(801) 555-0304' },
  { id: 't-bridger-fitness', name: 'Bridger Fitness', propertyId: 'prop-geneva', suite: 'E', contactName: 'Wade Higbee', contactEmail: 'wade@bridgerfitness.com', contactPhone: '(801) 555-0305' },
]

export function tenantById(id: string): Tenant {
  const t = tenants.find((t) => t.id === id)
  if (!t) throw new Error(`Unknown tenant ${id}`)
  return t
}
