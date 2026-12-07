import type { LoyaltyHistoryEntry, LoyaltyLocalState } from '@/types'
import { normalizePhone } from '@/utils/phone'

export const LOYALTY_STORAGE_KEY = 'almasfah_loyalty_v2'

export function defaultLoyaltyState(): LoyaltyLocalState {
  return {
    pointsBalance: 0,
    pointsRedeemedTotal: 0,
    lastPhone: null,
    history: [],
    lastIssuedCode: null,
    issuedCodes: [],
    usedCodes: [],
  }
}

function isHistoryEntry(value: unknown): value is LoyaltyHistoryEntry {
  if (!value || typeof value !== 'object') return false
  const row = value as LoyaltyHistoryEntry
  return (
    typeof row.orderRef === 'string' &&
    typeof row.pointsEarned === 'number' &&
    typeof row.at === 'string'
  )
}

function migrateLegacy(raw: string): LoyaltyLocalState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<LoyaltyLocalState> & {
      pointsRedeemed?: number
    }
    if (!parsed || typeof parsed !== 'object') return null
    return {
      pointsBalance: Math.max(0, Math.trunc(Number(parsed.pointsBalance) || 0)),
      pointsRedeemedTotal: Math.max(
        0,
        Math.trunc(
          Number(parsed.pointsRedeemedTotal ?? parsed.pointsRedeemed) || 0,
        ),
      ),
      lastPhone:
        typeof parsed.lastPhone === 'string' && parsed.lastPhone
          ? normalizePhone(parsed.lastPhone)
          : null,
      history: Array.isArray(parsed.history)
        ? parsed.history.filter(isHistoryEntry).map((h) => ({
            ...h,
            pointsRedeemed: Math.max(0, Math.trunc(h.pointsRedeemed || 0)),
            discountLyd: Math.max(0, Math.trunc(h.discountLyd || 0)),
            issuedNextCode: h.issuedNextCode || null,
          }))
        : [],
      lastIssuedCode:
        typeof parsed.lastIssuedCode === 'string' && parsed.lastIssuedCode
          ? parsed.lastIssuedCode
          : null,
      issuedCodes: Array.isArray(parsed.issuedCodes)
        ? parsed.issuedCodes.filter((c): c is string => typeof c === 'string')
        : [],
      usedCodes: Array.isArray(parsed.usedCodes)
        ? parsed.usedCodes.filter((c): c is string => typeof c === 'string')
        : [],
    }
  } catch {
    return null
  }
}

export function readLoyaltyState(): LoyaltyLocalState {
  try {
    const raw = localStorage.getItem(LOYALTY_STORAGE_KEY)
    if (raw) {
      return migrateLegacy(raw) ?? defaultLoyaltyState()
    }
    const legacy = localStorage.getItem('almasfah_loyalty_v1')
    if (legacy) {
      const migrated = migrateLegacy(legacy) ?? defaultLoyaltyState()
      writeLoyaltyState(migrated)
      return migrated
    }
    return defaultLoyaltyState()
  } catch {
    return defaultLoyaltyState()
  }
}

export function writeLoyaltyState(state: LoyaltyLocalState): void {
  try {
    localStorage.setItem(LOYALTY_STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* ignore quota / private mode */
  }
}

/**
 * Apply an order reward locally.
 * Empty `issuedNextCode` clears the unlocked threshold code (balance fell below threshold).
 */
export function applyLocalReward(
  prev: LoyaltyLocalState,
  entry: LoyaltyHistoryEntry,
  phone?: string | null,
  opts?: { clearThresholdCode?: boolean; keepThresholdCode?: string | null },
): LoyaltyLocalState {
  const applied = entry.appliedCode?.trim().toUpperCase() || null
  const issued = (entry.issuedNextCode || '').trim().toUpperCase()
  const usedCodes = applied
    ? Array.from(new Set([...prev.usedCodes, applied]))
    : prev.usedCodes
  const earned = Math.max(0, Math.trunc(entry.pointsEarned))
  const redeemed = Math.max(0, Math.trunc(entry.pointsRedeemed || 0))
  const nextBalance = Math.max(0, prev.pointsBalance - redeemed + earned)

  let lastIssuedCode = prev.lastIssuedCode
  let issuedCodes = prev.issuedCodes

  if (opts?.clearThresholdCode) {
    lastIssuedCode = null
  } else if (issued) {
    lastIssuedCode = issued
    issuedCodes = Array.from(new Set([...prev.issuedCodes, issued]))
  } else if (opts?.keepThresholdCode) {
    lastIssuedCode = opts.keepThresholdCode
  }

  return {
    pointsBalance: nextBalance,
    pointsRedeemedTotal: prev.pointsRedeemedTotal + redeemed,
    lastPhone: phone ? normalizePhone(phone) : prev.lastPhone,
    history: [entry, ...prev.history].slice(0, 40),
    lastIssuedCode,
    issuedCodes,
    usedCodes,
  }
}

/** Drop unlocked threshold code when balance falls below min redeem points. */
export function reconcileThresholdCode(
  state: LoyaltyLocalState,
  minRedeemPoints: number,
): LoyaltyLocalState {
  if (state.pointsBalance >= minRedeemPoints) return state
  if (!state.lastIssuedCode) return state
  return { ...state, lastIssuedCode: null }
}
