import type {
  CheckoutFormData,
  LoyaltyCodeInfo,
  LoyaltyLocalState,
  LoyaltyOrderReward,
  LoyaltyPreview,
  LoyaltySettings,
} from '@/types'
import type { DbLoyaltyCode, DbLoyaltyLedger, DbLoyaltySettings } from '@/types/database'
import { supabase } from '@/lib/supabase'
import {
  computeLoyaltyPreview,
  createOrderRef,
  DEFAULT_LOYALTY_SETTINGS,
  encodeLedgerNotes,
  generateLoyaltyCode,
  isThresholdUnlocked,
  normalizeLoyaltyCode,
  parseLedgerNotes,
  progressTowardRedeem,
  toSafeFloat,
  toSafeInt,
} from '@/utils/loyalty'
import { normalizePhone, phoneLookupVariants } from '@/utils/phone'
import {
  applyLocalReward,
  readLoyaltyState,
  reconcileThresholdCode,
  writeLoyaltyState,
} from '@/utils/loyaltyStorage'

function mapSettings(row: DbLoyaltySettings | null): LoyaltySettings {
  if (!row) return { ...DEFAULT_LOYALTY_SETTINGS }
  return {
    minRedeemPoints: Math.max(
      1,
      toSafeInt(row.min_redeem_points, DEFAULT_LOYALTY_SETTINGS.minRedeemPoints),
    ),
    lydPer100Points: Math.max(
      0,
      toSafeFloat(row.lyd_per_100_points, DEFAULT_LOYALTY_SETTINGS.lydPer100Points),
    ),
    pointsPer10Lyd: Math.max(
      0,
      toSafeInt(row.points_per_10_lyd, DEFAULT_LOYALTY_SETTINGS.pointsPer10Lyd),
    ),
    isRedemptionEnabled: row.is_redemption_enabled !== false,
  }
}

export async function fetchLoyaltySettings(): Promise<LoyaltySettings> {
  try {
    const { data, error } = await supabase
      .from('loyalty_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
    if (error) {
      console.error('[loyalty] settings fetch failed', error.message)
      return { ...DEFAULT_LOYALTY_SETTINGS }
    }
    return mapSettings(data as DbLoyaltySettings | null)
  } catch (err) {
    console.error('[loyalty] settings exception', err)
    return { ...DEFAULT_LOYALTY_SETTINGS }
  }
}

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
  settings: LoyaltySettings = DEFAULT_LOYALTY_SETTINGS,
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
          pointsPer10Lyd: settings.pointsPer10Lyd,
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
      pointsPer10Lyd: settings.pointsPer10Lyd,
    }),
  }
}

export function computeBalanceFromLedgerRows(
  rows: DbLoyaltyLedger[],
): { earned: number; redeemed: number; balance: number } {
  let earned = 0
  let redeemed = 0
  for (const row of rows) {
    const status = (row.status || '').toLowerCase()
    if (status === 'rejected' || status === 'cancelled' || status === 'void') {
      continue
    }
    earned += Math.max(0, toSafeInt(row.total_points_earned, 0))
    const meta = parseLedgerNotes(row.notes)
    redeemed += Math.max(0, meta.pointsRedeemed)
  }
  return {
    earned,
    redeemed,
    balance: Math.max(0, earned - redeemed),
  }
}

export async function lookupBalanceByPhone(
  rawPhone: string,
  local: LoyaltyLocalState = readLoyaltyState(),
): Promise<{
  phone: string
  balance: number
  earned: number
  redeemed: number
  source: 'remote' | 'local' | 'merged'
}> {
  const phone = normalizePhone(rawPhone)
  if (!phone) {
    return {
      phone: '',
      balance: local.pointsBalance,
      earned: local.pointsBalance + local.pointsRedeemedTotal,
      redeemed: local.pointsRedeemedTotal,
      source: 'local',
    }
  }

  const variants = phoneLookupVariants(rawPhone)

  try {
    const { data, error } = await supabase
      .from('loyalty_ledger')
      .select(
        'order_ref,customer_phone,total_points_earned,status,notes,issued_next_code,created_at',
      )
      .in('customer_phone', variants)
      .order('created_at', { ascending: false })
      .limit(200)

    if (error) {
      console.error('[loyalty] phone lookup failed', error.message)
      return {
        phone,
        balance: local.pointsBalance,
        earned: local.pointsBalance + local.pointsRedeemedTotal,
        redeemed: local.pointsRedeemedTotal,
        source: 'local',
      }
    }

    const rows = (data ?? []) as DbLoyaltyLedger[]
    const remote = computeBalanceFromLedgerRows(rows)
    const remoteRefs = new Set(rows.map((r) => r.order_ref))

    // Include local pending history not yet visible remotely
    let pendingEarned = 0
    let pendingRedeemed = 0
    for (const entry of local.history) {
      if (remoteRefs.has(entry.orderRef)) continue
      pendingEarned += Math.max(0, entry.pointsEarned)
      pendingRedeemed += Math.max(0, entry.pointsRedeemed || 0)
    }

    const earned = remote.earned + pendingEarned
    const redeemed = remote.redeemed + pendingRedeemed
    const balance = Math.max(0, earned - redeemed)

    return {
      phone,
      balance,
      earned,
      redeemed,
      source: pendingEarned > 0 || pendingRedeemed > 0 ? 'merged' : 'remote',
    }
  } catch (err) {
    console.error('[loyalty] phone lookup exception', err)
    return {
      phone,
      balance: local.pointsBalance,
      earned: local.pointsBalance + local.pointsRedeemedTotal,
      redeemed: local.pointsRedeemedTotal,
      source: 'local',
    }
  }
}

async function insertUniqueCode(orderRef: string, attempts = 6): Promise<string> {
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

    if (
      error &&
      (error.code === '23505' || /duplicate|unique/i.test(error.message))
    ) {
      continue
    }

    if (error) {
      console.error('[loyalty] issue code failed', error.message)
      break
    }
  }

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
  settings?: LoyaltySettings
}

export interface CompleteLoyaltyOrderResult {
  reward: LoyaltyOrderReward
  local: LoyaltyLocalState
}

export async function completeLoyaltyOrder(
  input: CompleteLoyaltyOrderInput,
): Promise<CompleteLoyaltyOrderResult> {
  const settings = input.settings ?? DEFAULT_LOYALTY_SETTINGS
  const minRedeem = settings.minRedeemPoints
  const orderRef = createOrderRef()
  const phone = normalizePhone(input.form.phone)
  const customerLabel = `${input.form.fullName.trim()} / ${phone || input.form.phone.trim()}`
  const preview = input.preview
  const appliedCode = input.appliedCode?.code ?? null

  const prevBalance = input.local.pointsBalance
  const nextBalance = Math.max(
    0,
    prevBalance - preview.pointsRedeemed + preview.totalPoints,
  )
  const unlocked = isThresholdUnlocked(nextBalance, minRedeem)
  const wasUnlocked = isThresholdUnlocked(prevBalance, minRedeem)

  let issuedNextCode: string | null = null
  if (unlocked) {
    const existing = (input.local.lastIssuedCode || '').trim().toUpperCase()
    const existingStillValid =
      wasUnlocked &&
      Boolean(existing) &&
      !input.local.usedCodes.includes(existing) &&
      existing !== (appliedCode || '')

    // Issue only when first crossing / re-crossing the threshold — not on every purchase.
    if (existingStillValid) {
      issuedNextCode = existing
    } else {
      issuedNextCode = await insertUniqueCode(orderRef)
    }
  }

  await markCodeUsed(input.appliedCode, customerLabel)

  const notes = encodeLedgerNotes({
    pointsRedeemed: preview.pointsRedeemed,
    discountLyd: preview.discountLyd,
  })

  try {
    const { error } = await supabase.from('loyalty_ledger').insert({
      order_ref: orderRef,
      customer_name: input.form.fullName.trim(),
      customer_phone: phone || input.form.phone.trim(),
      order_subtotal: preview.subtotalLyd,
      base_points: preview.basePoints,
      bonus_points: preview.bonusPoints,
      total_points_earned: preview.totalPoints,
      applied_code: appliedCode ?? '',
      issued_next_code: issuedNextCode ?? '',
      status: 'pending',
      notes,
    })
    if (error) console.error('[loyalty] ledger insert failed', error.message)
  } catch (err) {
    console.error('[loyalty] ledger insert exception', err)
  }

  const nextLocal = applyLocalReward(
    input.local,
    {
      orderRef,
      customerName: input.form.fullName.trim(),
      pointsEarned: preview.totalPoints,
      pointsRedeemed: preview.pointsRedeemed,
      discountLyd: preview.discountLyd,
      appliedCode,
      issuedNextCode,
      at: new Date().toISOString(),
    },
    phone || input.form.phone,
    unlocked
      ? { keepThresholdCode: issuedNextCode }
      : { clearThresholdCode: true },
  )
  writeLoyaltyState(nextLocal)

  const progress = progressTowardRedeem(nextLocal.pointsBalance, minRedeem)

  return {
    local: nextLocal,
    reward: {
      orderRef,
      appliedCode,
      basePoints: preview.basePoints,
      bonusPoints: preview.bonusPoints,
      pointsEarned: preview.totalPoints,
      pointsRedeemed: preview.pointsRedeemed,
      discountLyd: preview.discountLyd,
      pointsBalance: nextLocal.pointsBalance,
      issuedNextCode: unlocked ? nextLocal.lastIssuedCode : null,
      codeUnlocked: unlocked,
      pointsToThreshold: progress.remaining,
      minRedeemPoints: minRedeem,
      customerName: input.form.fullName.trim(),
      customerPhone: phone || input.form.phone.trim(),
    },
  }
}

export function clearCodeIfBelowThreshold(
  local: LoyaltyLocalState,
  minRedeemPoints: number,
): LoyaltyLocalState {
  return reconcileThresholdCode(local, minRedeemPoints)
}
