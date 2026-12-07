import type {
  CheckoutFormData,
  LoyaltyCodeInfo,
  LoyaltyLocalState,
  LoyaltyOrderReward,
  LoyaltyPreview,
} from '@/types'
import type { DbLoyaltyCode } from '@/types/database'
import { supabase } from '@/lib/supabase'
import {
  computeLoyaltyPreview,
  createOrderRef,
  generateLoyaltyCode,
  normalizeLoyaltyCode,
  toSafeFloat,
  toSafeInt,
} from '@/utils/loyalty'
import {
  applyLocalReward,
  readLoyaltyState,
  writeLoyaltyState,
} from '@/utils/loyaltyStorage'

function mapCodeRow(row: DbLoyaltyCode, source: 'remote' | 'local'): LoyaltyCodeInfo {
  return {
    id: row.id,
    code: normalizeLoyaltyCode(row.code),
    bonusPoints: Math.max(0, toSafeInt(row.bonus_points, 10)),
    multiplier: Math.max(1, toSafeFloat(row.multiplier, 1)),
    minOrderAmount: Math.max(0, toSafeInt(row.min_order_amount, 0)),
    isSingleUse: row.is_single_use !== false,
    isUsed: Boolean(row.is_used),
    isActive: row.is_active !== false,
    source,
  }
}

function localCodeFallback(
  code: string,
  local: LoyaltyLocalState,
): LoyaltyCodeInfo | null {
  const normalized = normalizeLoyaltyCode(code)
  if (!normalized) return null
  if (!local.issuedCodes.includes(normalized)) return null
  if (local.usedCodes.includes(normalized)) return null
  return {
    code: normalized,
    bonusPoints: 10,
    multiplier: 1,
    minOrderAmount: 0,
    isSingleUse: true,
    isUsed: false,
    isActive: true,
    source: 'local',
  }
}

export type LoyaltyValidateResult =
  | { ok: true; code: LoyaltyCodeInfo; preview: LoyaltyPreview }
  | { ok: false; reason: 'empty' | 'invalid' | 'used' | 'inactive' | 'min_order' }

export async function validateLoyaltyCode(
  rawCode: string,
  subtotalLyd: number,
  local: LoyaltyLocalState = readLoyaltyState(),
): Promise<LoyaltyValidateResult> {
  const code = normalizeLoyaltyCode(rawCode)
  if (!code) return { ok: false, reason: 'empty' }

  try {
    const { data, error } = await supabase
      .from('loyalty_codes')
      .select('*')
      .ilike('code', code)
      .maybeSingle()

    if (!error && data) {
      const mapped = mapCodeRow(data as DbLoyaltyCode, 'remote')
      if (!mapped.isActive) return { ok: false, reason: 'inactive' }
      if (mapped.isSingleUse && mapped.isUsed) return { ok: false, reason: 'used' }
      if (subtotalLyd < mapped.minOrderAmount) {
        return { ok: false, reason: 'min_order' }
      }
      return {
        ok: true,
        code: mapped,
        preview: computeLoyaltyPreview(subtotalLyd, {
          bonusPoints: mapped.bonusPoints,
          multiplier: mapped.multiplier,
          appliedCode: mapped.code,
        }),
      }
    }
  } catch (err) {
    console.error('[loyalty] validate remote failed', err)
  }

  const localCode = localCodeFallback(code, local)
  if (!localCode) return { ok: false, reason: 'invalid' }
  if (subtotalLyd < localCode.minOrderAmount) {
    return { ok: false, reason: 'min_order' }
  }

  return {
    ok: true,
    code: localCode,
    preview: computeLoyaltyPreview(subtotalLyd, {
      bonusPoints: localCode.bonusPoints,
      multiplier: localCode.multiplier,
      appliedCode: localCode.code,
    }),
  }
}

async function insertUniqueCode(
  orderRef: string,
  attempts = 6,
): Promise<string> {
  for (let i = 0; i < attempts; i += 1) {
    const code = generateLoyaltyCode('MSF')
    const { data, error } = await supabase
      .from('loyalty_codes')
      .insert({
        code,
        bonus_points: 10,
        multiplier: 1,
        min_order_amount: 0,
        is_single_use: true,
        is_used: false,
        is_active: true,
        issued_for_order_ref: orderRef,
      })
      .select('code')
      .maybeSingle()

    if (!error && data?.code) return normalizeLoyaltyCode(data.code)

    // Unique conflict — retry with a new code
    if (error && (error.code === '23505' || /duplicate|unique/i.test(error.message))) {
      continue
    }

    if (error) {
      console.error('[loyalty] issue code failed', error.message)
      break
    }
  }

  // Local-only fallback code if remote insert fails
  return generateLoyaltyCode('MSF')
}

async function markCodeUsed(
  codeInfo: LoyaltyCodeInfo | null,
  customerLabel: string,
): Promise<void> {
  if (!codeInfo || !codeInfo.isSingleUse) return
  if (codeInfo.source !== 'remote' || !codeInfo.id) return

  try {
    await supabase
      .from('loyalty_codes')
      .update({
        is_used: true,
        used_at: new Date().toISOString(),
        used_by_customer: customerLabel.slice(0, 120),
      })
      .eq('id', codeInfo.id)
      .eq('is_used', false)
  } catch (err) {
    console.error('[loyalty] mark used failed', err)
  }
}

export interface CompleteLoyaltyOrderInput {
  form: CheckoutFormData
  subtotalLyd: number
  appliedCode: LoyaltyCodeInfo | null
  preview: LoyaltyPreview
  local: LoyaltyLocalState
}

export interface CompleteLoyaltyOrderResult {
  reward: LoyaltyOrderReward
  local: LoyaltyLocalState
}

export async function completeLoyaltyOrder(
  input: CompleteLoyaltyOrderInput,
): Promise<CompleteLoyaltyOrderResult> {
  const orderRef = createOrderRef()
  const customerLabel = `${input.form.fullName.trim()} / ${input.form.phone.trim()}`
  const preview = input.preview
  const appliedCode = input.appliedCode?.code ?? null

  const issuedNextCode = await insertUniqueCode(orderRef)
  await markCodeUsed(input.appliedCode, customerLabel)

  try {
    const { error } = await supabase.from('loyalty_ledger').insert({
      order_ref: orderRef,
      customer_name: input.form.fullName.trim(),
      customer_phone: input.form.phone.trim(),
      order_subtotal: preview.subtotalLyd,
      base_points: preview.basePoints,
      bonus_points: preview.bonusPoints,
      total_points_earned: preview.totalPoints,
      applied_code: appliedCode ?? '',
      issued_next_code: issuedNextCode,
      status: 'pending',
      notes: '',
    })
    if (error) console.error('[loyalty] ledger insert failed', error.message)
  } catch (err) {
    console.error('[loyalty] ledger insert exception', err)
  }

  const nextLocal = applyLocalReward(input.local, {
    orderRef,
    customerName: input.form.fullName.trim(),
    pointsEarned: preview.totalPoints,
    appliedCode,
    issuedNextCode,
    at: new Date().toISOString(),
  })
  writeLoyaltyState(nextLocal)

  return {
    local: nextLocal,
    reward: {
      orderRef,
      appliedCode,
      basePoints: preview.basePoints,
      bonusPoints: preview.bonusPoints,
      pointsEarned: preview.totalPoints,
      pointsBalance: nextLocal.pointsBalance,
      issuedNextCode,
      customerName: input.form.fullName.trim(),
    },
  }
}
