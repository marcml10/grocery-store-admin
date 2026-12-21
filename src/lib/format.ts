const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** Format integer minor units (e.g. 4860 -> "$48.60"). */
export function formatMoneyMinor(amountMinor: number): string {
  return currencyFormatter.format(amountMinor / 100)
}

export function formatOrderCode(code: string): string {
  return code.startsWith('#') ? code : `#${code}`
}

export function formatProgress(packed: number, total: number): string {
  return `${packed} / ${total}`
}
