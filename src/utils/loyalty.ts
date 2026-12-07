import type { LoyaltyPreview } from '@/types'

/** 1 loyalty point per 10 LYD spent (integer floor). */
export const POINTS_PER_LYD_BLOCK = 10

export function computeBasePoints(subtotalLyd: number): number {
  const safe = Number.isFinite(subtotalLyd) ? Math.max(0, Math.trunc(subtotalLyd)) : 0
  return Math.floor(safe / POINTS_PER_LYD_BLOCK)
}

export function normalizeLoyaltyCode(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '')
}

export function generateLoyaltyCode(prefix = 'MSF'): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  for (let i = 0; i < 4; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)]
  }
  return `${prefix}-${suffix}`
}

export function createOrderRef(): string {
  const stamp = Date.now().toString(36).toUpperCase()
  const rand = Math.floor(Math.random() * 36 ** 3)
    .toString(36)
    .toUpperCase()
    .padStart(3, '0')
  return `ORD-${stamp}-${rand}`
}

export function computeLoyaltyPreview(
  subtotalLyd: number,
  opts?: {
    bonusPoints?: number
    multiplier?: number
    appliedCode?: string | null
  },
): LoyaltyPreview {
  const basePoints = computeBasePoints(subtotalLyd)
  const multiplier =
    typeof opts?.multiplier === 'number' && Number.isFinite(opts.multiplier)
      ? Math.max(1, opts.multiplier)
      : 1
  const codeBonus = Math.max(0, Math.trunc(opts?.bonusPoints ?? 0))
  const multipliedBase = Math.floor(basePoints * multiplier)
  const multiplierBonus = Math.max(0, multipliedBase - basePoints)
  const bonusPoints = codeBonus + multiplierBonus

  return {
    subtotalLyd: Math.max(0, Math.trunc(subtotalLyd)),
    basePoints,
    bonusPoints,
    totalPoints: basePoints + bonusPoints,
    appliedCode: opts?.appliedCode ? normalizeLoyaltyCode(opts.appliedCode) : null,
    multiplier,
  }
}

export function toSafeInt(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value)
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    if (Number.isFinite(n)) return Math.trunc(n)
  }
  return fallback
}

export function toSafeFloat(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    if (Number.isFinite(n)) return n
  }
  return fallback
}
