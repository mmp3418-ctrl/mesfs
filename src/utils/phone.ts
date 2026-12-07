/** Strip spaces, dashes, and symbols; keep digits only. */
export function digitsOnly(raw: string): string {
  return (raw || '').replace(/\D+/g, '')
}

/**
 * Canonical Libya-aware phone key for loyalty lookups.
 * Examples: 0915981943 → 218915981943, +218 91-5981943 → 218915981943
 */
export function normalizePhone(raw: string): string {
  let digits = digitsOnly(raw)
  if (!digits) return ''

  if (digits.startsWith('00')) digits = digits.slice(2)

  if (digits.startsWith('218')) {
    return digits
  }

  if (digits.startsWith('0') && digits.length >= 9) {
    return `218${digits.slice(1)}`
  }

  if (digits.length === 9 && (digits.startsWith('9') || digits.startsWith('91'))) {
    return `218${digits}`
  }

  return digits
}

/** Variants to match older ledger rows that stored local or international formats. */
export function phoneLookupVariants(raw: string): string[] {
  const normalized = normalizePhone(raw)
  if (!normalized) return []

  const local = normalized.startsWith('218')
    ? `0${normalized.slice(3)}`
    : normalized.startsWith('0')
      ? normalized
      : `0${normalized}`

  const bare = normalized.startsWith('218') ? normalized.slice(3) : normalized.replace(/^0/, '')
  const plus = normalized.startsWith('218') ? `+${normalized}` : normalized

  return Array.from(
    new Set(
      [normalized, local, bare, plus, digitsOnly(raw), raw.trim()].filter(
        (v) => typeof v === 'string' && v.length >= 8,
      ),
    ),
  )
}
