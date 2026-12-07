import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type {
  CheckoutFormData,
  LoyaltyCodeInfo,
  LoyaltyLocalState,
  LoyaltyOrderReward,
  LoyaltyPreview,
  LoyaltySettings,
} from '@/types'
import {
  computeLoyaltyPreview,
  computeRedemption,
  DEFAULT_LOYALTY_SETTINGS,
  isThresholdUnlocked,
  progressTowardRedeem,
} from '@/utils/loyalty'
import {
  defaultLoyaltyState,
  readLoyaltyState,
  reconcileThresholdCode,
  writeLoyaltyState,
} from '@/utils/loyaltyStorage'
import { normalizePhone } from '@/utils/phone'
import {
  completeLoyaltyOrder,
  fetchLoyaltySettings,
  lookupBalanceByPhone,
  validateLoyaltyCode,
  type LoyaltyValidateResult,
} from '@/services/loyaltyService'

interface LoyaltyContextValue {
  local: LoyaltyLocalState
  settings: LoyaltySettings
  pointsBalance: number
  /** Unlocked threshold loyalty/discount code (only when balance >= min). */
  thresholdCode: string | null
  codeUnlocked: boolean
  draftCode: string
  setDraftCode: (value: string) => void
  appliedCode: LoyaltyCodeInfo | null
  validating: boolean
  validationError: string | null
  redeemEnabled: boolean
  setRedeemEnabled: (value: boolean) => void
  canRedeem: boolean
  redeemProgress: {
    current: number
    target: number
    ratio: number
    remaining: number
  }
  lookupPhone: string
  setLookupPhone: (value: string) => void
  lookupLoading: boolean
  lookupMessage: string | null
  lastReward: LoyaltyOrderReward | null
  previewFor: (subtotalLyd: number) => LoyaltyPreview
  applyDraftCode: (subtotalLyd: number) => Promise<boolean>
  applyThresholdCode: (subtotalLyd: number) => Promise<boolean>
  clearAppliedCode: () => void
  clearLastReward: () => void
  lookupPointsByPhone: () => Promise<boolean>
  syncBalanceForPhone: (phone: string) => Promise<number>
  finalizeOrder: (
    form: CheckoutFormData,
    subtotalLyd: number,
  ) => Promise<LoyaltyOrderReward>
}

const LoyaltyContext = createContext<LoyaltyContextValue | null>(null)

function reasonToKey(
  reason: Exclude<LoyaltyValidateResult, { ok: true }>['reason'],
): string {
  switch (reason) {
    case 'empty':
      return 'loyalty.errorEmpty'
    case 'used':
      return 'loyalty.errorUsed'
    case 'inactive':
      return 'loyalty.errorInactive'
    case 'min_order':
      return 'loyalty.errorMinOrder'
    default:
      return 'loyalty.errorInvalid'
  }
}

export function LoyaltyProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<LoyaltyLocalState>(() => {
    try {
      return readLoyaltyState()
    } catch {
      return defaultLoyaltyState()
    }
  })
  const [settings, setSettings] = useState<LoyaltySettings>({
    ...DEFAULT_LOYALTY_SETTINGS,
  })
  const [draftCode, setDraftCodeState] = useState('')
  const [appliedCode, setAppliedCode] = useState<LoyaltyCodeInfo | null>(null)
  const [validating, setValidating] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [redeemEnabled, setRedeemEnabledState] = useState(false)
  const [lookupPhone, setLookupPhoneState] = useState(
    () => local.lastPhone ?? '',
  )
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupMessage, setLookupMessage] = useState<string | null>(null)
  const [lastReward, setLastReward] = useState<LoyaltyOrderReward | null>(null)
  const settingsLoadedRef = useRef(false)

  useEffect(() => {
    if (settingsLoadedRef.current) return
    settingsLoadedRef.current = true
    let cancelled = false
    void (async () => {
      const next = await fetchLoyaltySettings()
      if (!cancelled) setSettings(next)
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const pointsBalance = local.pointsBalance

  const codeUnlocked = useMemo(
    () => isThresholdUnlocked(pointsBalance, settings.minRedeemPoints),
    [pointsBalance, settings.minRedeemPoints],
  )

  const thresholdCode = useMemo(() => {
    if (!codeUnlocked) return null
    const code = (local.lastIssuedCode || '').trim().toUpperCase()
    if (!code || local.usedCodes.includes(code)) return null
    return code
  }, [codeUnlocked, local.lastIssuedCode, local.usedCodes])

  const canRedeem =
    settings.isRedemptionEnabled &&
    pointsBalance >= settings.minRedeemPoints

  const redeemProgress = useMemo(
    () => progressTowardRedeem(pointsBalance, settings.minRedeemPoints),
    [pointsBalance, settings.minRedeemPoints],
  )

  // Hide/clear threshold code if balance drops below min_redeem_points
  useEffect(() => {
    if (codeUnlocked) return
    if (!local.lastIssuedCode) return
    setLocal((prev) => {
      const next = reconcileThresholdCode(prev, settings.minRedeemPoints)
      if (next === prev || next.lastIssuedCode === prev.lastIssuedCode) {
        return prev
      }
      writeLoyaltyState(next)
      return next
    })
  }, [codeUnlocked, local.lastIssuedCode, settings.minRedeemPoints])

  const setDraftCode = useCallback((value: string) => {
    setDraftCodeState(value)
    setValidationError(null)
  }, [])

  const setLookupPhone = useCallback((value: string) => {
    setLookupPhoneState(value)
    setLookupMessage(null)
  }, [])

  const setRedeemEnabled = useCallback(
    (value: boolean) => {
      if (value && !canRedeem) {
        setRedeemEnabledState(false)
        return
      }
      setRedeemEnabledState(value)
    },
    [canRedeem],
  )

  // Auto-disable redeem toggle if balance drops below threshold
  useEffect(() => {
    if (!canRedeem && redeemEnabled) {
      setRedeemEnabledState(false)
    }
  }, [canRedeem, redeemEnabled])

  const clearAppliedCode = useCallback(() => {
    setAppliedCode(null)
    setValidationError(null)
  }, [])

  const clearLastReward = useCallback(() => {
    setLastReward(null)
  }, [])

  const previewFor = useCallback(
    (subtotalLyd: number): LoyaltyPreview => {
      const redemption = computeRedemption(
        pointsBalance,
        subtotalLyd,
        settings,
        redeemEnabled,
      )
      return computeLoyaltyPreview(subtotalLyd, {
        bonusPoints: appliedCode?.bonusPoints,
        multiplier: appliedCode?.multiplier,
        appliedCode: appliedCode?.code,
        pointsPer10Lyd: settings.pointsPer10Lyd,
        pointsRedeemed: redemption.pointsRedeemed,
        discountLyd: redemption.discountLyd,
        balance: pointsBalance,
      })
    },
    [appliedCode, pointsBalance, redeemEnabled, settings],
  )

  const applyDraftCode = useCallback(
    async (subtotalLyd: number) => {
      if (validating) return false
      setValidating(true)
      setValidationError(null)
      try {
        const result = await validateLoyaltyCode(
          draftCode,
          subtotalLyd,
          local,
          settings,
        )
        if (!result.ok) {
          setAppliedCode(null)
          setValidationError(reasonToKey(result.reason))
          return false
        }
        setAppliedCode(result.code)
        setDraftCodeState(result.code.code)
        setValidationError(null)
        return true
      } catch {
        setAppliedCode(null)
        setValidationError('loyalty.errorInvalid')
        return false
      } finally {
        setValidating(false)
      }
    },
    [draftCode, local, settings, validating],
  )

  const applyThresholdCode = useCallback(
    async (subtotalLyd: number) => {
      if (!thresholdCode) return false
      setDraftCodeState(thresholdCode)
      setValidating(true)
      setValidationError(null)
      try {
        const result = await validateLoyaltyCode(
          thresholdCode,
          subtotalLyd,
          local,
          settings,
        )
        if (!result.ok) {
          setAppliedCode(null)
          setValidationError(reasonToKey(result.reason))
          return false
        }
        setAppliedCode(result.code)
        setValidationError(null)
        return true
      } catch {
        setAppliedCode(null)
        setValidationError('loyalty.errorInvalid')
        return false
      } finally {
        setValidating(false)
      }
    },
    [local, settings, thresholdCode],
  )

  const syncBalanceForPhone = useCallback(
    async (phone: string) => {
      const result = await lookupBalanceByPhone(phone, local)
      if (!result.phone) return local.pointsBalance

      setLocal((prev) => {
        const merged: LoyaltyLocalState = {
          ...prev,
          pointsBalance: result.balance,
          pointsRedeemedTotal: Math.max(
            prev.pointsRedeemedTotal,
            result.redeemed,
          ),
          lastPhone: result.phone,
        }
        const next = reconcileThresholdCode(
          merged,
          settings.minRedeemPoints,
        )
        writeLoyaltyState(next)
        return next
      })
      setLookupPhoneState(result.phone)
      return result.balance
    },
    [local, settings.minRedeemPoints],
  )

  const lookupPointsByPhone = useCallback(async () => {
    if (lookupLoading) return false
    const phone = normalizePhone(lookupPhone)
    if (!phone) {
      setLookupMessage('loyalty.lookupEmpty')
      return false
    }
    setLookupLoading(true)
    setLookupMessage(null)
    try {
      const balance = await syncBalanceForPhone(lookupPhone)
      setLookupMessage(
        balance > 0 ? 'loyalty.lookupFound' : 'loyalty.lookupZero',
      )
      return true
    } catch {
      setLookupMessage('loyalty.lookupFailed')
      return false
    } finally {
      setLookupLoading(false)
    }
  }, [lookupLoading, lookupPhone, syncBalanceForPhone])

  const finalizeOrder = useCallback(
    async (form: CheckoutFormData, subtotalLyd: number) => {
      // Sync remote balance by checkout phone before locking redemption math
      let workingLocal = local
      try {
        const synced = await lookupBalanceByPhone(form.phone, local)
        if (synced.phone) {
          workingLocal = {
            ...local,
            pointsBalance: synced.balance,
            pointsRedeemedTotal: Math.max(
              local.pointsRedeemedTotal,
              synced.redeemed,
            ),
            lastPhone: synced.phone,
          }
          writeLoyaltyState(workingLocal)
          setLocal(workingLocal)
        }
      } catch {
        /* keep local */
      }

      const redemption = computeRedemption(
        workingLocal.pointsBalance,
        subtotalLyd,
        settings,
        redeemEnabled &&
          settings.isRedemptionEnabled &&
          workingLocal.pointsBalance >= settings.minRedeemPoints,
      )

      const preview = computeLoyaltyPreview(subtotalLyd, {
        bonusPoints: appliedCode?.bonusPoints,
        multiplier: appliedCode?.multiplier,
        appliedCode: appliedCode?.code,
        pointsPer10Lyd: settings.pointsPer10Lyd,
        pointsRedeemed: redemption.pointsRedeemed,
        discountLyd: redemption.discountLyd,
        balance: workingLocal.pointsBalance,
      })

      const result = await completeLoyaltyOrder({
        form,
        subtotalLyd,
        appliedCode,
        preview,
        local: workingLocal,
        settings,
      })
      setLocal(result.local)
      setLastReward(result.reward)
      setAppliedCode(null)
      setDraftCodeState('')
      setValidationError(null)
      setRedeemEnabledState(false)
      setLookupPhoneState(result.reward.customerPhone)
      return result.reward
    },
    [appliedCode, local, redeemEnabled, settings],
  )

  const value = useMemo<LoyaltyContextValue>(
    () => ({
      local,
      settings,
      pointsBalance,
      thresholdCode,
      codeUnlocked,
      draftCode,
      setDraftCode,
      appliedCode,
      validating,
      validationError,
      redeemEnabled,
      setRedeemEnabled,
      canRedeem,
      redeemProgress,
      lookupPhone,
      setLookupPhone,
      lookupLoading,
      lookupMessage,
      lastReward,
      previewFor,
      applyDraftCode,
      applyThresholdCode,
      clearAppliedCode,
      clearLastReward,
      lookupPointsByPhone,
      syncBalanceForPhone,
      finalizeOrder,
    }),
    [
      local,
      settings,
      pointsBalance,
      thresholdCode,
      codeUnlocked,
      draftCode,
      setDraftCode,
      appliedCode,
      validating,
      validationError,
      redeemEnabled,
      setRedeemEnabled,
      canRedeem,
      redeemProgress,
      lookupPhone,
      setLookupPhone,
      lookupLoading,
      lookupMessage,
      lastReward,
      previewFor,
      applyDraftCode,
      applyThresholdCode,
      clearAppliedCode,
      clearLastReward,
      lookupPointsByPhone,
      syncBalanceForPhone,
      finalizeOrder,
    ],
  )

  return (
    <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>
  )
}

export function useLoyalty(): LoyaltyContextValue {
  const ctx = useContext(LoyaltyContext)
  if (!ctx) {
    throw new Error('useLoyalty must be used within LoyaltyProvider')
  }
  return ctx
}
