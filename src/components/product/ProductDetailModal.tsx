import { useEffect, useId, useState } from 'react'
import { X, Minus, Plus, ShoppingCart } from 'lucide-react'
import type { Product } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { formatLyd } from '@/utils/money'
import { localizeVehicle } from '@/i18n/translations'
import { ProductVisual } from '@/components/product/ProductVisual'

interface ProductDetailModalProps {
  product: Product | null
  open: boolean
  onClose: () => void
}

export function ProductDetailModal({
  product,
  open,
  onClose,
}: ProductDetailModalProps) {
  const { locale, t, L } = useLanguage()
  const { addItem } = useCart()
  const { pushToast } = useToast()
  const [qty, setQty] = useState(1)
  const titleId = useId()

  useEffect(() => {
    if (open) setQty(1)
  }, [open, product?.id])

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

  if (!open || !product) return null

  const specs: { label: string; value?: string }[] = [
    { label: t('products.viscosity'), value: product.specs.viscosity },
    { label: t('products.api'), value: product.specs.apiRating },
    { label: t('products.acea'), value: product.specs.aceaRating },
    { label: t('products.volume'), value: product.specs.volume },
    {
      label: t('products.compatible'),
      value: L(product.specs.compatibleVehicles),
    },
  ]

  const handleAdd = () => {
    if (!product.inStock) return
    addItem(product.id, qty)
    pushToast(t('toast.addedToCart'), 'success')
    onClose()
  }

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
        aria-label={t('products.close')}
        onClick={onClose}
      />

      <div className="relative z-10 flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-border-subtle bg-canvas shadow-2xl sm:rounded-2xl">
        <div className="h-1.5 w-full bg-gradient-to-r from-brand via-brand-gold to-precision" />

        <div className="flex items-center justify-between border-b border-border-subtle px-4 py-3 sm:px-6">
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            {product.brand}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex size-11 items-center justify-center rounded-md text-ink-soft transition-colors hover:bg-surface-silver hover:text-charcoal"
            aria-label={t('products.close')}
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-4 sm:p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <ProductVisual product={product} size="lg" />

            <div className="flex flex-col gap-4">
              <div>
                <h2
                  id={titleId}
                  className="text-xl font-extrabold leading-snug text-charcoal md:text-2xl"
                >
                  {L(product.name)}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                  {L(product.description)}
                </p>
                <span className="mt-3 inline-flex rounded-full border border-border-subtle bg-surface-silver px-2.5 py-1 text-xs font-semibold text-charcoal">
                  {localizeVehicle(locale, product.vehicleType)}
                </span>
              </div>

              <p className="tabular-nums text-2xl font-extrabold text-brand">
                {formatLyd(product.priceLyd, locale)}
              </p>

              <div>
                <h3 className="mb-2 text-sm font-bold text-charcoal">
                  {t('products.specs')}
                </h3>
                <div className="overflow-hidden rounded-lg border border-border-subtle">
                  <table className="w-full text-sm">
                    <tbody>
                      {specs
                        .filter((row) => row.value)
                        .map((row) => (
                          <tr
                            key={row.label}
                            className="border-b border-border-subtle last:border-b-0"
                          >
                            <th
                              scope="row"
                              className="bg-surface-silver px-3 py-2.5 text-start font-semibold text-ink-soft"
                            >
                              {row.label}
                            </th>
                            <td className="px-3 py-2.5 text-charcoal">{row.value}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center rounded-md border border-border-subtle bg-surface-muted">
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-ink-soft hover:text-charcoal"
                    aria-label={t('cart.decrease')}
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                  >
                    <Minus className="size-4" />
                  </button>
                  <span className="min-w-10 text-center tabular-nums font-bold text-charcoal">
                    {qty}
                  </span>
                  <button
                    type="button"
                    className="inline-flex size-11 items-center justify-center text-ink-soft hover:text-charcoal"
                    aria-label={t('cart.increase')}
                    onClick={() => setQty((q) => q + 1)}
                  >
                    <Plus className="size-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  disabled={!product.inStock}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md btn-brand-gradient px-4 py-2.5 text-sm font-bold text-canvas shadow-sm disabled:opacity-50 sm:flex-none sm:px-6"
                >
                  <ShoppingCart className="size-4" />
                  {product.inStock ? t('products.add') : t('products.outOfStock')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
