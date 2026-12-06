/** Format whole LYD integers with locale-aware grouping. Never uses floats. */
export function formatLyd(amountLyd: number, locale: 'ar' | 'en'): string {
  const safe = Number.isFinite(amountLyd) ? Math.max(0, Math.trunc(amountLyd)) : 0
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-LY' : 'en-LY', {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  }).format(safe)

  return locale === 'ar' ? `${formatted} د.ل` : `LYD ${formatted}`
}

export function lineTotal(unitPriceLyd: number, quantity: number): number {
  const price = Math.max(0, Math.trunc(unitPriceLyd))
  const qty = Math.max(0, Math.trunc(quantity))
  return price * qty
}

export function sumTotals(amounts: number[]): number {
  return amounts.reduce((acc, n) => acc + Math.max(0, Math.trunc(n)), 0)
}
