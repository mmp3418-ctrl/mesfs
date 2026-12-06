import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, RotateCcw } from 'lucide-react'
import type { Product } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useStoreData } from '@/context/StoreDataContext'
import { SectionHeading } from '@/components/common/SectionHeading'
import { EmptyCatalogState } from '@/components/common/EmptyCatalogState'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductDetailModal } from '@/components/product/ProductDetailModal'
import {
  getCategoryOptions,
  getVehicleOptions,
  type ProductFilters,
} from '@/services/productService'
import { extractViscosity } from '@/services/mappers'

function normalizeVehicleParam(raw: string | null): ProductFilters['vehicleType'] {
  if (raw === 'car') return 'cars'
  if (raw === 'truck') return 'trucks'
  if (raw === 'cars' || raw === 'trucks' || raw === 'both') return raw
  return 'all'
}

function normalizeCategoryParam(raw: string | null): ProductFilters['category'] {
  if (raw === 'engine_oil' || raw === 'oil') return 'oils'
  if (
    raw === 'oil_filter' ||
    raw === 'air_filter' ||
    raw === 'fuel_filter'
  ) {
    return 'filters'
  }
  if (raw === 'transmission_fluid' || raw === 'additive') return 'fluids'
  if (raw === 'oils' || raw === 'filters' || raw === 'fluids' || raw === 'services') {
    return raw
  }
  return 'all'
}

export function ProductsPage() {
  const { t, L } = useLanguage()
  const { products, loading, error, refreshAll } = useStoreData()
  const [params, setParams] = useSearchParams()
  const [selected, setSelected] = useState<Product | null>(null)
  const [query, setQuery] = useState(params.get('q') ?? '')

  const vehicleType = normalizeVehicleParam(params.get('vehicle'))
  const category = normalizeCategoryParam(params.get('category'))
  const searchQuery = params.get('q') ?? ''
  const hasActiveFilters =
    vehicleType !== 'all' || category !== 'all' || Boolean(searchQuery.trim())

  const vehicleOptions = useMemo(() => getVehicleOptions(), [])
  const categoryOptions = useMemo(() => getCategoryOptions(), [])

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return products.filter((product) => {
      if (vehicleType !== 'all') {
        if (
          product.vehicleType !== vehicleType &&
          product.vehicleType !== 'both'
        ) {
          return false
        }
      }
      if (category !== 'all' && product.category !== category) return false
      if (!q) return true
      const haystack = [
        product.name.ar,
        product.name.en,
        product.brand,
        product.sku ?? '',
        product.specs.viscosity ?? '',
        extractViscosity(product.name.ar, product.name.en) ?? '',
        product.specs.volume,
      ]
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [products, vehicleType, category, searchQuery])

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === 'all') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const applySearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParam('q', query.trim())
  }

  const resetFilters = () => {
    setQuery('')
    setParams({}, { replace: true })
  }

  return (
    <div className="bg-surface-muted/40">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading title={t('products.title')} subtitle={t('products.subtitle')} />

        <div className="mt-8 space-y-4 rounded-xl border border-border-subtle bg-surface p-4 card-engineered sm:p-5">
          <form onSubmit={applySearch} className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('products.search')}
              className="w-full min-h-12 rounded-md border border-border-subtle bg-surface-muted pe-4 ps-10 text-sm text-ink placeholder:text-muted focus:border-brand"
            />
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            <fieldset>
              <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
                {t('products.vehicle')}
              </legend>
              <div className="flex flex-wrap gap-2">
                {vehicleOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateParam('vehicle', opt.id)}
                    className={`min-h-10 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                      vehicleType === opt.id
                        ? 'bg-brand text-white shadow-sm'
                        : 'border border-border-subtle bg-surface text-ink hover:border-brand hover:text-brand'
                    }`}
                  >
                    {L(opt.label)}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">
                {t('products.category')}
              </legend>
              <div className="flex flex-wrap gap-2">
                {categoryOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateParam('category', opt.id)}
                    className={`min-h-10 rounded-full px-3.5 text-sm font-semibold transition-colors ${
                      category === opt.id
                        ? 'bg-brand text-white shadow-sm'
                        : 'border border-border-subtle bg-surface text-ink hover:border-brand hover:text-brand'
                    }`}
                  >
                    {L(opt.label)}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-ink-soft hover:text-brand"
          >
            <RotateCcw className="size-3.5" />
            {t('products.reset')}
          </button>
        </div>

        {loading ? (
          <p className="mt-10 text-ink-soft">{t('products.loading')}</p>
        ) : error ? (
          <div className="mt-10 rounded-xl border border-brand/30 bg-surface p-6 text-center card-engineered">
            <p className="text-sm text-ink-soft">{t('products.error')}</p>
            <button
              type="button"
              onClick={() => void refreshAll()}
              className="mt-3 text-sm font-bold text-brand"
            >
              {t('products.retry')}
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="mt-10">
            <EmptyCatalogState />
          </div>
        ) : filtered.length === 0 ? (
          <div className="mt-10 rounded-xl border border-border-subtle bg-surface p-10 text-center card-engineered">
            <p className="text-ink-soft">
              {hasActiveFilters ? t('products.noMatch') : t('products.empty')}
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 text-sm font-bold text-brand"
            >
              {t('products.reset')}
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpen={setSelected}
              />
            ))}
          </div>
        )}

        <ProductDetailModal
          product={selected}
          open={Boolean(selected)}
          onClose={() => setSelected(null)}
        />
      </div>
    </div>
  )
}
