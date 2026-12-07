import { useMemo } from 'react'
import { CheckCircle2, Copy, Gift, Search, X } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useLoyalty } from '@/context/LoyaltyContext'
import { useToast } from '@/context/ToastContext'
import { copyText } from '@/utils/clipboard'
import { formatLyd } from '@/utils/money'

interface CartLoyaltyPanelProps {
  subtotalLyd: number
}

export function CartLoyaltyPanel({ subtotalLyd }: CartLoyaltyPanelProps) {
  const { locale, t } = useLanguage()
  const { pushToast } = useToast()
  const {
    pointsBalance,
    draftCode,
    setDraftCode,
    appliedCode,
    validating,
    validationError,
    previewFor,
    applyDraftCode,
    applyThresholdCode,
    clearAppliedCode,
    settings,
    redeemEnabled,
    setRedeemEnabled,
    canRedeem,
    redeemProgress,
    thresholdCode,
    codeUnlocked,
    lookupPhone,
    setLookupPhone,
    lookupLoading,
    lookupMessage,
    lookupPointsByPhone,
  } = useLoyalty()

  const preview = useMemo(
    () => previewFor(subtotalLyd),
    [previewFor, subtotalLyd],
  )

  const handleApply = () => {
    void applyDraftCode(subtotalLyd)
  }

  const handleCopyThreshold = async () => {
    if (!thresholdCode) return
    const ok = await copyText(thresholdCode)
    pushToast(ok ? t('toast.copied') : t('toast.copyFailed'), ok ? 'success' : 'info')
  }

  return (
    <section className="mt-5 overflow-hidden rounded-xl border border-white/10 bg-charcoal/70">
      <div className="h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-md bg-brand/20 text-precision">
            <Gift className="size-5" strokeWidth={1.75} />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-extrabold text-white">
              {t('loyalty.title')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-silver">
              {t('loyalty.subtitle')}
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-silver">
            <span>{t('loyalty.progressLabel')}</span>
            <span className="tabular-nums font-bold text-precision">
              {redeemProgress.current} / {redeemProgress.target}{' '}
              {t('loyalty.pointsUnit')}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-obsidian">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand via-brand-gold to-precision transition-[width] duration-300"
              style={{ width: `${Math.round(redeemProgress.ratio * 100)}%` }}
            />
          </div>
          <p className="mt-1.5 text-[11px] text-muted">
            {codeUnlocked
              ? t('loyalty.redeemReady')
              : t('loyalty.pointsRemaining').replace(
                  '{n}',
                  String(redeemProgress.remaining),
                )}
          </p>
        </div>

        {codeUnlocked && thresholdCode ? (
          <div className="mt-4 rounded-md border border-precision/35 bg-precision/10 p-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-precision">
              {t('loyalty.unlockedCode')}
            </p>
            <p className="mt-1 break-all font-mono text-lg font-extrabold text-white tabular-nums">
              {thresholdCode}
            </p>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => void handleCopyThreshold()}
                className="inline-flex min-h-10 flex-1 items-center justify-center gap-2 rounded-md border border-white/20 px-3 text-sm font-bold text-white hover:border-brand"
              >
                <Copy className="size-3.5" />
                {t('loyalty.copyCode')}
              </button>
              <button
                type="button"
                onClick={() => void applyThresholdCode(subtotalLyd)}
                disabled={validating}
                className="inline-flex min-h-10 flex-1 items-center justify-center rounded-md btn-brand-gradient px-3 text-sm font-bold text-white disabled:opacity-50"
              >
                {t('loyalty.applyUnlocked')}
              </button>
            </div>
          </div>
        ) : null}

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs sm:text-sm">
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.balance')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-precision">
              {pointsBalance}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.thisOrder')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-white">
              +{preview.totalPoints}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.bonusPoints')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-brand-gold">
              +{preview.bonusPoints}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.discount')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-precision">
              {formatLyd(preview.discountLyd, locale)}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          {t('loyalty.rateHint')
            .replace('{pts}', String(settings.pointsPer10Lyd))
            .replace('{lyd}', '10')
            .replace(
              '{redeem}',
              `${settings.lydPer100Points} / 100`,
            )}
        </p>

        {settings.isRedemptionEnabled ? (
          <label
            className={`mt-4 flex cursor-pointer items-start gap-3 rounded-md border px-3 py-3 ${
              canRedeem
                ? 'border-precision/35 bg-precision/10'
                : 'border-white/10 bg-obsidian/40 opacity-70'
            }`}
          >
            <input
              type="checkbox"
              className="mt-1 size-4 accent-[#FF6A00]"
              checked={redeemEnabled && canRedeem}
              disabled={!canRedeem}
              onChange={(e) => setRedeemEnabled(e.target.checked)}
            />
            <span className="min-w-0">
              <span className="block text-sm font-bold text-white">
                {t('loyalty.redeemToggle')}
              </span>
              <span className="mt-1 block text-[11px] leading-relaxed text-silver">
                {canRedeem
                  ? t('loyalty.redeemHint')
                      .replace('{pts}', String(preview.pointsRedeemed))
                      .replace(
                        '{discount}',
                        formatLyd(preview.discountLyd, locale),
                      )
                  : t('loyalty.redeemLocked').replace(
                      '{n}',
                      String(settings.minRedeemPoints),
                    )}
              </span>
            </span>
          </label>
        ) : null}

        <div className="mt-4 border-t border-white/10 pt-4">
          <label
            htmlFor="loyalty-lookup-phone"
            className="text-xs font-semibold text-silver"
          >
            {t('loyalty.lookupLabel')}
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input
              id="loyalty-lookup-phone"
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              placeholder="091xxxxxxx"
              className="min-h-11 w-full flex-1 rounded-md border border-white/15 bg-obsidian px-3 text-sm text-white placeholder:text-muted focus:border-brand"
              inputMode="tel"
              autoComplete="tel"
            />
            <button
              type="button"
              onClick={() => void lookupPointsByPhone()}
              disabled={lookupLoading || !lookupPhone.trim()}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-white/20 px-4 text-sm font-bold text-white hover:border-brand disabled:opacity-50"
            >
              <Search className="size-4" />
              {lookupLoading ? t('loyalty.lookupLoading') : t('loyalty.lookup')}
            </button>
          </div>
          {lookupMessage ? (
            <p className="mt-2 text-xs text-brand-gold" role="status">
              {t(lookupMessage).replace('{n}', String(pointsBalance))}
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          <label
            htmlFor="loyalty-code"
            className="text-xs font-semibold text-silver"
          >
            {t('loyalty.codeLabel')}
          </label>
          <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
            <input
              id="loyalty-code"
              value={draftCode}
              onChange={(e) => setDraftCode(e.target.value)}
              placeholder={t('loyalty.codePlaceholder')}
              className="min-h-11 w-full flex-1 rounded-md border border-white/15 bg-obsidian px-3 text-sm text-white placeholder:text-muted focus:border-brand"
              autoComplete="off"
              spellCheck={false}
              inputMode="text"
            />
            <button
              type="button"
              onClick={handleApply}
              disabled={validating || !draftCode.trim()}
              className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-md btn-brand-gradient px-4 text-sm font-bold text-white disabled:opacity-50"
            >
              {validating ? t('loyalty.validating') : t('loyalty.apply')}
            </button>
          </div>

          {validationError ? (
            <p className="mt-2 text-xs text-red-400" role="alert">
              {t(validationError)}
            </p>
          ) : null}

          {appliedCode ? (
            <div className="mt-3 flex items-center justify-between gap-2 rounded-md border border-precision/30 bg-precision/10 px-3 py-2">
              <p className="flex min-w-0 items-center gap-1.5 text-xs font-semibold text-precision">
                <CheckCircle2 className="size-3.5 shrink-0" />
                <span className="truncate">
                  {t('loyalty.applied')}: {appliedCode.code}
                </span>
              </p>
              <button
                type="button"
                onClick={clearAppliedCode}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-silver hover:bg-white/10 hover:text-white"
                aria-label={t('loyalty.clearCode')}
              >
                <X className="size-4" />
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}
