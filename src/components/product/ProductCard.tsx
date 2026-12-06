import { useState } from 'react'
import { ShoppingCart, Check, Car, Truck } from 'lucide-react'
import type { Product } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useToast } from '@/context/ToastContext'
import { formatLyd } from '@/utils/money'
import { localizeGrade } from '@/i18n/translations'
import { ProductVisual } from '@/components/product/ProductVisual'

interface ProductCardProps {
  product: Product
  onOpen: (product: Product) => void
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const { locale, t, L } = useLanguage()
  const { addItem } = useCart()
  const { pushToast } = useToast()
  const [justAdded, setJustAdded] = useState(false)

  const isPremium =
    product.grade === 'heavy_duty' || product.grade === 'synthetic'
  const badgeColor = isPremium
    ? 'bg-precision text-obsidian'
    : 'bg-brand text-canvas'

  const VehicleIcon =
    product.vehicleType === 'trucks'
      ? Truck
      : product.vehicleType === 'cars'
        ? Car
        : Car

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (!product.inStock) return
    addItem(product.id, 1)
    pushToast(t('toast.addedToCart'), 'success')
    setJustAdded(true)
    window.setTimeout(() => setJustAdded(false), 1200)
  }

  const gradeLabel = localizeGrade(locale, product.grade)
  const badgeText = product.specs.viscosity
    ? `${product.specs.viscosity} ${gradeLabel}`
    : gradeLabel

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onOpen(product)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onOpen(product)
        }
      }}
      className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-border-subtle bg-canvas card-engineered card-engineered-hover transition-all duration-300 hover:-translate-y-1.5 hover:border-brand focus-visible:border-brand"
      aria-label={`${t('products.viewDetails')}: ${L(product.name)}`}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-brand-gold to-precision opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

      <div className="relative p-3 pb-0">
        <ProductVisual product={product} />
        <span
          className={`absolute start-5 top-5 max-w-[70%] truncate rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide shadow-sm ${badgeColor}`}
        >
          {badgeText}
        </span>
        <span className="absolute end-5 top-5 inline-flex size-8 items-center justify-center rounded-full border border-border-subtle bg-canvas/95 text-charcoal shadow-sm">
          <VehicleIcon className="size-4" strokeWidth={2} />
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 pt-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-brand">
            {product.brand}
          </p>
          <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-charcoal">
            {L(product.name)}
          </h3>
        </div>

        <div className="flex items-center gap-2 rounded-md border border-border-subtle bg-surface-silver px-2.5 py-1.5 text-[11px] font-semibold text-ink-soft">
          <span>{product.specs.volume}</span>
          <span className="h-3 w-px bg-silver" />
          <span className="truncate">
            {product.specs.apiRating ?? product.specs.aceaRating ?? gradeLabel}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border-subtle pt-3">
          <p className="tabular-nums text-lg font-extrabold text-obsidian">
            <span className="text-brand">{formatLyd(product.priceLyd, locale)}</span>
          </p>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.inStock}
            className="inline-flex min-h-11 items-center gap-2 rounded-md btn-brand-gradient px-3 py-2 text-sm font-bold text-canvas shadow-sm transition-opacity duration-200 hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {justAdded ? (
              <>
                <Check className="size-4" />
                {t('products.added')}
              </>
            ) : (
              <>
                <ShoppingCart className="size-4" />
                {product.inStock ? t('products.add') : t('products.outOfStock')}
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
