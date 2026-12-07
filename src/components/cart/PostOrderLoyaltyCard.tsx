import { Copy, Gift, Sparkles } from 'lucide-react'
import type { LoyaltyOrderReward } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useToast } from '@/context/ToastContext'
import { copyText } from '@/utils/clipboard'
import { formatLyd } from '@/utils/money'

interface PostOrderLoyaltyCardProps {
  reward: LoyaltyOrderReward
  onDismiss: () => void
}

export function PostOrderLoyaltyCard({
  reward,
  onDismiss,
}: PostOrderLoyaltyCardProps) {
  const { locale, t } = useLanguage()
  const { pushToast } = useToast()

  const handleCopy = async () => {
    const ok = await copyText(reward.issuedNextCode)
    pushToast(ok ? t('toast.copied') : t('toast.copyFailed'), ok ? 'success' : 'info')
  }

  return (
    <section
      className="relative mb-8 overflow-hidden rounded-xl border border-border-subtle bg-surface p-5 card-engineered sm:p-6"
      role="status"
    >
      <div className="absolute inset-x-0 top-0 h-1.5 card-accent-bar" />
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand ring-1 ring-brand/25">
          <Gift className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="flex flex-wrap items-center gap-2 text-lg font-extrabold text-ink">
            <Sparkles className="size-4 text-brand-gold" />
            {t('loyalty.rewardTitle')}
          </h2>
          <p className="mt-1 text-sm text-ink-soft">{t('loyalty.rewardSubtitle')}</p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <Stat
          label={t('loyalty.pointsRedeemed')}
          value={String(reward.pointsRedeemed)}
        />
        <Stat
          label={t('loyalty.discount')}
          value={formatLyd(reward.discountLyd, locale)}
        />
        <Stat
          label={t('loyalty.pointsEarned')}
          value={String(reward.pointsEarned)}
          accent
        />
        <Stat
          label={t('loyalty.balanceRemaining')}
          value={String(reward.pointsBalance)}
        />
        <Stat
          label={t('loyalty.applied')}
          value={reward.appliedCode ?? t('loyalty.none')}
        />
        <Stat label={t('loyalty.orderRef')} value={reward.orderRef} />
      </div>

      <div className="mt-5 rounded-xl border border-brand/25 bg-surface-muted p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-brand">
          {t('loyalty.nextCode')}
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="break-all font-mono text-xl font-extrabold tracking-wide text-ink tabular-nums">
            {reward.issuedNextCode}
          </p>
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md btn-brand-gradient px-4 text-sm font-bold text-white shadow-sm"
          >
            <Copy className="size-4" />
            {t('loyalty.copyCode')}
          </button>
        </div>
        <p className="mt-2 text-xs text-ink-soft">{t('loyalty.nextCodeHint')}</p>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        className="mt-5 w-full min-h-11 rounded-md border border-border-subtle text-sm font-semibold text-ink hover:border-brand hover:text-brand"
      >
        {t('loyalty.dismiss')}
      </button>
    </section>
  )
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string
  value: string
  accent?: boolean
}) {
  return (
    <div className="rounded-lg border border-border-subtle bg-surface-muted px-3 py-2.5">
      <p className="text-[11px] font-semibold text-muted">{label}</p>
      <p
        className={`mt-1 break-all text-sm font-extrabold tabular-nums ${
          accent ? 'text-brand' : 'text-ink'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
