import { useMemo } from 'react'
import { Gift, CheckCircle2, X } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useLoyalty } from '@/context/LoyaltyContext'

interface CartLoyaltyPanelProps {
  subtotalLyd: number
}

export function CartLoyaltyPanel({ subtotalLyd }: CartLoyaltyPanelProps) {
  const { t } = useLanguage()
  const {
    pointsBalance,
    draftCode,
    setDraftCode,
    appliedCode,
    validating,
    validationError,
    previewFor,
    applyDraftCode,
    clearAppliedCode,
  } = useLoyalty()

  const preview = useMemo(
    () => previewFor(subtotalLyd),
    [previewFor, subtotalLyd],
  )

  const handleApply = () => {
    void applyDraftCode(subtotalLyd)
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

        <dl className="mt-4 grid grid-cols-2 gap-2 text-xs sm:text-sm">
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.balance')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-precision">
              {pointsBalance}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.basePoints')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-white">
              {preview.basePoints}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.bonusPoints')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-brand-gold">
              +{preview.bonusPoints}
            </dd>
          </div>
          <div className="rounded-md border border-white/10 bg-obsidian/60 px-3 py-2">
            <dt className="text-silver">{t('loyalty.thisOrder')}</dt>
            <dd className="mt-1 tabular-nums text-base font-extrabold text-precision">
              {preview.totalPoints}
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-[11px] leading-relaxed text-muted">
          {t('loyalty.rateHint')}
        </p>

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
