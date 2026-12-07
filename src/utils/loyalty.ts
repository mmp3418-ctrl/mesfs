import type { LoyaltyPreview, LoyaltySettings } from '@/types'

export const DEFAULT_LOYALTY_SETTINGS: LoyaltySettings = {
  minRedeemPoints: 500,
  lydPer100Points: 5,
  pointsPer10Lyd: 1,
  isRedemptionEnabled: true,
}

export function computeBasePoints(
  subtotalLyd: number,
  pointsPer10Lyd: number = DEFAULT_LOYALTY_SETTINGS.pointsPer10Lyd,
): number {
  const safe = Number.isFinite(subtotalLyd) ? Math.max(0, Math.trunc(subtotalLyd)) : 0
  const rate = Math.max(0, Math.trunc(pointsPer10Lyd))
  if (rate <= 0) return 0
  return Math.floor(safe / 10) * rate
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

export function computeRedeemDiscountLyd(
  points: number,
  lydPer100Points: number,
): number {
  const pts = Math.max(0, Math.trunc(points))
  const rate = Math.max(0, Number(lydPer100Points) || 0)
  return Math.floor((pts * rate) / 100)
}

/** Points needed to reach at least `discountLyd` LYD at the configured rate. */
export function computePointsForDiscount(
  discountLyd: number,
  lydPer100Points: number,
): number {
  const discount = Math.max(0, Math.trunc(discountLyd))
  const rate = Math.max(0, Number(lydPer100Points) || 0)
  if (discount <= 0 || rate <= 0) return 0
  return Math.ceil((discount * 100) / rate)
}

export function computeRedemption(
  balance: number,
  subtotalLyd: number,
  settings: LoyaltySettings,
  redeemEnabled: boolean,
): { pointsRedeemed: number; discountLyd: number } {
  if (
    !redeemEnabled ||
    !settings.isRedemptionEnabled ||
    balance < settings.minRedeemPoints
  ) {
    return { pointsRedeemed: 0, discountLyd: 0 }
  }

  const maxByBalance = computeRedeemDiscountLyd(
    balance,
    settings.lydPer100Points,
  )
  const desiredDiscount = Math.min(
    Math.max(0, Math.trunc(subtotalLyd)),
    maxByBalance,
  )
  if (desiredDiscount <= 0) return { pointsRedeemed: 0, discountLyd: 0 }

  let pointsRedeemed = computePointsForDiscount(
    desiredDiscount,
    settings.lydPer100Points,
  )
  pointsRedeemed = Math.min(balance, pointsRedeemed)
  const discountLyd = Math.min(
    Math.max(0, Math.trunc(subtotalLyd)),
    computeRedeemDiscountLyd(pointsRedeemed, settings.lydPer100Points),
  )

  return { pointsRedeemed, discountLyd }
}

export function computeLoyaltyPreview(
  subtotalLyd: number,
  opts?: {
    bonusPoints?: number
    multiplier?: number
    appliedCode?: string | null
    pointsPer10Lyd?: number
    pointsRedeemed?: number
    discountLyd?: number
    balance?: number
  },
): LoyaltyPreview {
  const basePoints = computeBasePoints(
    subtotalLyd,
    opts?.pointsPer10Lyd ?? DEFAULT_LOYALTY_SETTINGS.pointsPer10Lyd,
  )
  const multiplier =
    typeof opts?.multiplier === 'number' && Number.isFinite(opts.multiplier)
      ? Math.max(1, opts.multiplier)
      : 1
  const codeBonus = Math.max(0, Math.trunc(opts?.bonusPoints ?? 0))
  const multipliedBase = Math.floor(basePoints * multiplier)
  const multiplierBonus = Math.max(0, multipliedBase - basePoints)
  const bonusPoints = codeBonus + multiplierBonus
  const totalPoints = basePoints + bonusPoints
  const discountLyd = Math.max(0, Math.trunc(opts?.discountLyd ?? 0))
  const pointsRedeemed = Math.max(0, Math.trunc(opts?.pointsRedeemed ?? 0))
  const payableLyd = Math.max(0, Math.trunc(subtotalLyd) - discountLyd)
  const balance = Math.max(0, Math.trunc(opts?.balance ?? 0))

  return {
    subtotalLyd: Math.max(0, Math.trunc(subtotalLyd)),
    payableLyd,
    basePoints,
    bonusPoints,
    totalPoints,
    pointsRedeemed,
    discountLyd,
    projectedBalance: Math.max(0, balance - pointsRedeemed + totalPoints),
    appliedCode: opts?.appliedCode
      ? normalizeLoyaltyCode(opts.appliedCode)
      : null,
    multiplier,
  }
}

export function progressTowardRedeem(
  balance: number,
  minRedeemPoints: number,
): { current: number; target: number; ratio: number; remaining: number } {
  const target = Math.max(1, Math.trunc(minRedeemPoints))
  const current = Math.max(0, Math.trunc(balance))
  return {
    current,
    target,
    ratio: Math.min(1, current / target),
    remaining: Math.max(0, target - current),
  }
}

/** Loyalty/discount codes unlock only at or above the redeem threshold. */
export function isThresholdUnlocked(
  balance: number,
  minRedeemPoints: number,
): boolean {
  return Math.max(0, Math.trunc(balance)) >= Math.max(1, Math.trunc(minRedeemPoints))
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

const META_PREFIX = 'loyalty_meta:v1'

export function encodeLedgerNotes(meta: {
  pointsRedeemed: number
  discountLyd: number
}): string {
  return `${META_PREFIX};redeem_pts=${Math.max(0, Math.trunc(meta.pointsRedeemed))};discount_lyd=${Math.max(0, Math.trunc(meta.discountLyd))}`
}

export function parseLedgerNotes(notes: string | null | undefined): {
  pointsRedeemed: number
  discountLyd: number
} {
  const raw = (notes || '').trim()
  if (!raw.includes(META_PREFIX) && !raw.includes('redeem_pts=')) {
    return { pointsRedeemed: 0, discountLyd: 0 }
  }
  const redeemMatch = raw.match(/redeem_pts=(\d+)/i)
  const discountMatch = raw.match(/discount_lyd=(\d+)/i)
  return {
    pointsRedeemed: redeemMatch ? toSafeInt(redeemMatch[1], 0) : 0,
    discountLyd: discountMatch ? toSafeInt(discountMatch[1], 0) : 0,
  }
}
