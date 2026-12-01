export function formatCurrency(amount: number): string {
  return `$${Math.round(amount).toLocaleString('en-US')}`
}

export function formatPercent(pct: number): string {
  return `${pct}%`
}
