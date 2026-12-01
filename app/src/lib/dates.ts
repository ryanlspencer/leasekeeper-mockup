export const DEMO_DATE = new Date('2027-01-12T09:00:00')

const MS_PER_DAY = 1000 * 60 * 60 * 24

export function daysFromDemo(dateStr: string): number {
  const d = new Date(dateStr + 'T00:00:00')
  return Math.round((d.getTime() - DEMO_DATE.getTime()) / MS_PER_DAY)
}

export function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function formatLongDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatWithRelativeDays(dateStr: string): string {
  const days = daysFromDemo(dateStr)
  const short = formatShortDate(dateStr)
  if (days === 0) return `${short} (today)`
  if (days > 0) return `${short} (in ${days} day${days === 1 ? '' : 's'})`
  return `${short} (${Math.abs(days)} day${Math.abs(days) === 1 ? '' : 's'} overdue)`
}

export function isOverdue(dateStr: string): boolean {
  return daysFromDemo(dateStr) < 0
}
