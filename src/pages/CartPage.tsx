import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useLoyalty } from '@/context/LoyaltyContext'
import { SectionHeading } from '@/components/common/SectionHeading'
import { ProductVisual } from '@/components/product/ProductVisual'
import { CartLoyaltyPanel } from '@/components/cart/CartLoyaltyPanel'
import { PostOrderLoyaltyCard } from '@/components/cart/PostOrderLoyaltyCard'
import { WhatsAppCheckoutModal } from '@/components/cart/WhatsAppCheckoutModal'
import { formatLyd } from '@/utils/money'

export function CartPage() {
  const { locale, t, L } = useLanguage()
  const { lines, subtotalLyd, setQuantity, removeItem, itemCount } = useCart()
  const { lastReward, clearLastReward, previewFor } = useLoyalty()
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  const loyaltyPreview = useMemo(
    () => previewFor(subtotalLyd),
    [previewFor, subtotalLyd],
  )
  const payableLyd = loyaltyPreview.payableLyd

  if (itemCount === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading title={t('cart.title')} subtitle={t('cart.subtitle')} />
        {lastReward ? (
          <div className="mt-8">
            <PostOrderLoyaltyCard
              reward={lastReward}
              onDismiss={clearLastReward}
            />
          </div>
        ) : null}
        <div className="mt-10 flex flex-col items-center rounded-xl border border-border-subtle bg-surface px-6 py-16 text-center card-engineered">
          <ShoppingBag className="size-12 text-silver" strokeWidth={1.5} />
          <p className="mt-4 text-ink-soft">{t('cart.empty')}</p>
          <Link
            to="/products"
            className="mt-6 inline-flex min-h-11 items-center rounded-md btn-brand-gradient px-5 text-sm font-bold text-white shadow-sm"
          >
            {t('cart.browse')}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-surface-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading title={t('cart.title')} subtitle={t('cart.subtitle')} />

        {lastReward ? (
          <div className="mt-8">
            <PostOrderLoyaltyCard
              reward={lastReward}
              onDismiss={clearLastReward}
            />
          </div>
        ) : null}

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_minmax(260px,320px)]">
          <ul className="space-y-4">
            {lines.map((line) => (
              <li
                key={line.productId}
                className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface p-4 card-engineered sm:flex-row sm:items-center"
              >
                <div className="w-full shrink-0 sm:w-28">
                  <ProductVisual product={line.product} size="sm" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-base font-bold text-ink">
                    {L(line.product.name)}
                  </h3>
                  <p className="mt-1 text-sm font-semibold text-brand">
                    {line.product.brand}
                  </p>
                  <p className="mt-2 tabular-nums text-sm text-ink-soft">
                    {t('cart.unit')}: {formatLyd(line.product.priceLyd, locale)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center rounded-md border border-border-subtle bg-surface-muted">
                    <button
                      type="button"
                      className="inline-flex size-11 items-center justify-center text-ink-soft hover:text-ink"
                      aria-label={t('cart.decrease')}
                      onClick={() =>
                        setQuantity(line.productId, line.quantity - 1)
                      }
                    >
                      <Minus className="size-4" />
                    </button>
                    <span className="min-w-10 text-center tabular-nums font-bold text-ink">
                      {line.quantity}
                    </span>
                    <button
                      type="button"
                      className="inline-flex size-11 items-center justify-center text-ink-soft hover:text-ink"
                      aria-label={t('cart.increase')}
                      onClick={() =>
                        setQuantity(line.productId, line.quantity + 1)
                      }
                    >
                      <Plus className="size-4" />
                    </button>
                  </div>

                  <p className="tabular-nums text-base font-extrabold text-brand">
                    {formatLyd(line.lineTotalLyd, locale)}
                  </p>

                  <button
                    type="button"
                    onClick={() => removeItem(line.productId)}
                    className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-red-500 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                    {t('cart.remove')}
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="h-fit overflow-hidden rounded-xl border border-white/10 bg-obsidian lg:sticky lg:top-24">
            <div className="h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />
            <div className="p-5">
              <div className="flex items-center justify-between text-sm">
                <span className="text-silver">{t('cart.subtotal')}</span>
                <span className="tabular-nums font-semibold text-white">
                  {formatLyd(subtotalLyd, locale)}
                </span>
              </div>
              {loyaltyPreview.discountLyd > 0 ? (
                <div className="mt-3 flex items-center justify-between text-sm">
                  <span className="text-silver">{t('loyalty.discount')}</span>
                  <span className="tabular-nums font-semibold text-brand-gold">
                    −{formatLyd(loyaltyPreview.discountLyd, locale)}
                  </span>
                </div>
              ) : null}
              <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                <span className="font-bold text-white">{t('cart.total')}</span>
                <span className="tabular-nums text-xl font-extrabold text-precision">
                  {formatLyd(payableLyd, locale)}
                </span>
              </div>

              <CartLoyaltyPanel subtotalLyd={subtotalLyd} />

              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="mt-6 inline-flex w-full min-h-12 items-center justify-center gap-2 rounded-md btn-brand-gradient text-sm font-bold text-white shadow-md"
              >
                <MessageCircle className="size-4" />
                {t('cart.checkout')}
              </button>
            </div>
          </aside>
        </div>

        <WhatsAppCheckoutModal
          open={checkoutOpen}
          onClose={() => setCheckoutOpen(false)}
        />
      </div>
    </div>
  )
}
