import type { Property } from '../types'

export const properties: Property[] = [
  { id: 'prop-riverwoods', name: 'Riverwoods Plaza', city: 'Provo', type: 'Retail', suiteCount: 6 },
  { id: 'prop-centerst', name: 'Center Street Offices', city: 'Orem', type: 'Office', suiteCount: 7 },
  { id: 'prop-geneva', name: 'Geneva Road Flex', city: 'Vineyard', type: 'Flex/Industrial', suiteCount: 5 },
]

export function propertyById(id: string): Property {
  const p = properties.find((p) => p.id === id)
  if (!p) throw new Error(`Unknown property ${id}`)
  return p
}
