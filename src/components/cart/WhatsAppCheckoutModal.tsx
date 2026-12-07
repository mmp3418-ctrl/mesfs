import { useEffect, useId, useState } from 'react'
import { MessageCircle, X } from 'lucide-react'
import type { CheckoutFormData } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useLoyalty } from '@/context/LoyaltyContext'
import { useStoreData } from '@/context/StoreDataContext'
import { openWhatsAppCheckout } from '@/utils/whatsappOrder'
import { formatLyd } from '@/utils/money'

interface WhatsAppCheckoutModalProps {
  open: boolean
  onClose: () => void
}

type FormErrors = Partial<Record<keyof CheckoutFormData, string>>

const emptyForm: CheckoutFormData = {
  fullName: '',
  phone: '',
  area: '',
  address: '',
  notes: '',
}

function validate(
  form: CheckoutFormData,
  t: (key: string) => string,
): FormErrors {
  const errors: FormErrors = {}
  if (!form.fullName.trim()) errors.fullName = t('checkout.required')
  if (!form.phone.trim()) {
    errors.phone = t('checkout.required')
  } else if (!/^[\d\s+\-()]{8,20}$/.test(form.phone.trim())) {
    errors.phone = t('checkout.phoneInvalid')
  }
  if (!form.area.trim()) errors.area = t('checkout.required')
  if (!form.address.trim()) errors.address = t('checkout.required')
  return errors
}

export function WhatsAppCheckoutModal({
  open,
  onClose,
}: WhatsAppCheckoutModalProps) {
  const { locale, t } = useLanguage()
  const { lines, subtotalLyd, clearCart } = useCart()
  const { contact } = useStoreData()
  const { previewFor, finalizeOrder } = useLoyalty()
  const [form, setForm] = useState<CheckoutFormData>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitting, setSubmitting] = useState(false)
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    setForm(emptyForm)
    setErrors({})
    setSubmitting(false)
  }, [open])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null

  const preview = previewFor(subtotalLyd)

  const update =
    (field: keyof CheckoutFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }))
      setErrors((prev) => ({ ...prev, [field]: undefined }))
    }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting || lines.length === 0) return

    const nextErrors = validate(form, t)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    try {
      const reward = await finalizeOrder(form, subtotalLyd)
      openWhatsAppCheckout(
        form,
        lines,
        subtotalLyd,
        locale,
        contact.orderWhatsappNumber,
        reward,
      )
      clearCart()
      onClose()
    } catch (err) {
      console.error('[checkout] loyalty finalize failed', err)
      setSubmitting(false)
    }
  }

  const fieldClass =
    'mt-1.5 w-full min-h-11 rounded-md border border-border-subtle bg-surface-muted px-3 py-2 text-sm text-ink placeholder:text-muted transition-colors focus:border-brand'

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <button
        type="button"
        className="absolute inset-0 bg-obsidian/45 backdrop-blur-sm"
        aria-label={t('checkout.cancel')}
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-border-subtle bg-surface shadow-2xl sm:rounded-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand via-brand-gold to-precision" />

        <div className="flex items-start justify-between gap-3 border-b border-border-subtle px-4 py-4 sm:px-6">
          <div>
            <h2 id={titleId} className="text-lg font-extrabold text-ink">
              {t('checkout.title')}
            </h2>
            <p className="mt-1 text-sm text-ink-soft">{t('checkout.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-ink-soft hover:bg-surface-silver hover:text-ink"
            aria-label={t('checkout.cancel')}
          >
            <X className="size-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="overflow-y-auto p-4 sm:p-6"
          noValidate
        >
          <div className="space-y-4">
            <Field id="fullName" label={t('checkout.fullName')} error={errors.fullName}>
              <input
                id="fullName"
                className={fieldClass}
                value={form.fullName}
                onChange={update('fullName')}
                autoComplete="name"
                required
              />
            </Field>

            <Field id="phone" label={t('checkout.phone')} error={errors.phone}>
              <input
                id="phone"
                type="tel"
                className={fieldClass}
                value={form.phone}
                onChange={update('phone')}
                autoComplete="tel"
                inputMode="tel"
                placeholder="091xxxxxxx"
                required
              />
            </Field>

            <Field id="area" label={t('checkout.area')} error={errors.area}>
              <input
                id="area"
                className={fieldClass}
                value={form.area}
                onChange={update('area')}
                autoComplete="address-level2"
                required
              />
            </Field>

            <Field id="address" label={t('checkout.address')} error={errors.address}>
              <textarea
                id="address"
                rows={3}
                className={`${fieldClass} min-h-24 resize-y`}
                value={form.address}
                onChange={update('address')}
                autoComplete="street-address"
                required
              />
            </Field>

            <Field id="notes" label={t('checkout.notes')}>
              <textarea
                id="notes"
                rows={2}
                className={`${fieldClass} min-h-20 resize-y`}
                value={form.notes}
                onChange={update('notes')}
              />
            </Field>
          </div>

          <div className="mt-6 space-y-2 rounded-lg border border-border-subtle bg-obsidian px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-silver">{t('cart.subtotal')}</span>
              <span className="tabular-nums font-semibold text-white">
                {formatLyd(subtotalLyd, locale)}
              </span>
            </div>
            {preview.discountLyd > 0 ? (
              <div className="flex items-center justify-between text-sm">
                <span className="text-silver">{t('loyalty.discount')}</span>
                <span className="tabular-nums font-semibold text-brand-gold">
                  −{formatLyd(preview.discountLyd, locale)}
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between border-t border-white/10 pt-2">
              <span className="text-sm text-silver">{t('cart.total')}</span>
              <span className="tabular-nums text-lg font-extrabold text-precision">
                {formatLyd(preview.payableLyd, locale)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs text-silver">
              <span>{t('loyalty.thisOrder')}</span>
              <span className="tabular-nums font-bold text-brand-gold">
                +{preview.totalPoints} {t('loyalty.pointsUnit')}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center rounded-md border border-border-subtle px-4 text-sm font-semibold text-ink transition-colors hover:border-silver"
            >
              {t('checkout.cancel')}
            </button>
            <button
              type="submit"
              disabled={submitting || lines.length === 0}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md btn-brand-gradient px-5 text-sm font-bold text-white shadow-sm disabled:opacity-60"
            >
              <MessageCircle className="size-4" />
              {submitting ? t('loyalty.finalizing') : t('checkout.submit')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string
  label: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs text-red-500" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}
