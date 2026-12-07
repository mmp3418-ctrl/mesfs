import type { LoyaltyHistoryEntry, LoyaltyLocalState } from '@/types'

export const LOYALTY_STORAGE_KEY = 'almasfah_loyalty_v1'

export function defaultLoyaltyState(): LoyaltyLocalState {
  return {
    pointsBalance: 0,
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
    typeof row.issuedNextCode === 'string' &&
    typeof row.pointsEarned === 'number' &&
    typeof row.at === 'string'
  )
}

export function readLoyaltyState(): LoyaltyLocalState {
  try {
    const raw = localStorage.getItem(LOYALTY_STORAGE_KEY)
    if (!raw) return defaultLoyaltyState()
    const parsed = JSON.parse(raw) as Partial<LoyaltyLocalState>
    const history = Array.isArray(parsed.history)
      ? parsed.history.filter(isHistoryEntry).slice(0, 40)
      : []
    const issuedCodes = Array.isArray(parsed.issuedCodes)
      ? parsed.issuedCodes.filter((c): c is string => typeof c === 'string')
      : []
    const usedCodes = Array.isArray(parsed.usedCodes)
      ? parsed.usedCodes.filter((c): c is string => typeof c === 'string')
      : []

    return {
      pointsBalance: Math.max(0, Math.trunc(Number(parsed.pointsBalance) || 0)),
      history,
      lastIssuedCode:
        typeof parsed.lastIssuedCode === 'string' && parsed.lastIssuedCode
          ? parsed.lastIssuedCode
          : null,
      issuedCodes,
      usedCodes,
    }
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

export function applyLocalReward(
  prev: LoyaltyLocalState,
  entry: LoyaltyHistoryEntry,
): LoyaltyLocalState {
  const applied = entry.appliedCode?.trim().toUpperCase() || null
  const issued = entry.issuedNextCode.trim().toUpperCase()
  const usedCodes = applied
    ? Array.from(new Set([...prev.usedCodes, applied]))
    : prev.usedCodes
  const issuedCodes = issued
    ? Array.from(new Set([...prev.issuedCodes, issued]))
    : prev.issuedCodes

  return {
    pointsBalance: prev.pointsBalance + Math.max(0, Math.trunc(entry.pointsEarned)),
    history: [entry, ...prev.history].slice(0, 40),
    lastIssuedCode: issued || prev.lastIssuedCode,
    issuedCodes,
    usedCodes,
  }
}
