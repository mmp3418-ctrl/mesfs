import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type {
  CheckoutFormData,
  LoyaltyCodeInfo,
  LoyaltyLocalState,
  LoyaltyOrderReward,
  LoyaltyPreview,
} from '@/types'
import { computeLoyaltyPreview } from '@/utils/loyalty'
import {
  defaultLoyaltyState,
  readLoyaltyState,
} from '@/utils/loyaltyStorage'
import {
  completeLoyaltyOrder,
  validateLoyaltyCode,
  type LoyaltyValidateResult,
} from '@/services/loyaltyService'

interface LoyaltyContextValue {
  local: LoyaltyLocalState
  pointsBalance: number
  draftCode: string
  setDraftCode: (value: string) => void
  appliedCode: LoyaltyCodeInfo | null
  validating: boolean
  validationError: string | null
  lastReward: LoyaltyOrderReward | null
  previewFor: (subtotalLyd: number) => LoyaltyPreview
  applyDraftCode: (subtotalLyd: number) => Promise<boolean>
  clearAppliedCode: () => void
  clearLastReward: () => void
  finalizeOrder: (
    form: CheckoutFormData,
    subtotalLyd: number,
  ) => Promise<LoyaltyOrderReward>
}

const LoyaltyContext = createContext<LoyaltyContextValue | null>(null)

function reasonToKey(reason: Exclude<LoyaltyValidateResult, { ok: true }>['reason']): string {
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
  const [draftCode, setDraftCodeState] = useState('')
  const [appliedCode, setAppliedCode] = useState<LoyaltyCodeInfo | null>(null)
  const [validating, setValidating] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [lastReward, setLastReward] = useState<LoyaltyOrderReward | null>(null)

  const setDraftCode = useCallback((value: string) => {
    setDraftCodeState(value)
    setValidationError(null)
  }, [])

  const clearAppliedCode = useCallback(() => {
    setAppliedCode(null)
    setValidationError(null)
  }, [])

  const clearLastReward = useCallback(() => {
    setLastReward(null)
  }, [])

  const previewFor = useCallback(
    (subtotalLyd: number): LoyaltyPreview => {
      if (!appliedCode) return computeLoyaltyPreview(subtotalLyd)
      return computeLoyaltyPreview(subtotalLyd, {
        bonusPoints: appliedCode.bonusPoints,
        multiplier: appliedCode.multiplier,
        appliedCode: appliedCode.code,
      })
    },
    [appliedCode],
  )

  const applyDraftCode = useCallback(
    async (subtotalLyd: number) => {
      if (validating) return false
      setValidating(true)
      setValidationError(null)
      try {
        const result = await validateLoyaltyCode(draftCode, subtotalLyd, local)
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
    [draftCode, local, validating],
  )

  const finalizeOrder = useCallback(
    async (form: CheckoutFormData, subtotalLyd: number) => {
      const preview = previewFor(subtotalLyd)
      const result = await completeLoyaltyOrder({
        form,
        subtotalLyd,
        appliedCode,
        preview,
        local,
      })
      setLocal(result.local)
      setLastReward(result.reward)
      setAppliedCode(null)
      setDraftCodeState('')
      setValidationError(null)
      return result.reward
    },
    [appliedCode, local, previewFor],
  )

  const value = useMemo<LoyaltyContextValue>(
    () => ({
      local,
      pointsBalance: local.pointsBalance,
      draftCode,
      setDraftCode,
      appliedCode,
      validating,
      validationError,
      lastReward,
      previewFor,
      applyDraftCode,
      clearAppliedCode,
      clearLastReward,
      finalizeOrder,
    }),
    [
      local,
      draftCode,
      setDraftCode,
      appliedCode,
      validating,
      validationError,
      lastReward,
      previewFor,
      applyDraftCode,
      clearAppliedCode,
      clearLastReward,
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
