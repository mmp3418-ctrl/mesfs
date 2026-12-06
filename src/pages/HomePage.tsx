import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Truck,
  Wrench,
  Zap,
  Car,
} from 'lucide-react'
import type { Product } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useStoreData } from '@/context/StoreDataContext'
import { SectionHeading } from '@/components/common/SectionHeading'
import { EmptyCatalogState } from '@/components/common/EmptyCatalogState'
import { ViscosityGuide } from '@/components/home/ViscosityGuide'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductDetailModal } from '@/components/product/ProductDetailModal'
import { getProductTypeCards } from '@/services/productService'

export function HomePage() {
  const { locale, t, L, dir } = useLanguage()
  const { products, siteContent, loading } = useStoreData()
  const [selected, setSelected] = useState<Product | null>(null)
  const Arrow = dir === 'rtl' ? ArrowLeft : ArrowRight

  const featured = useMemo(() => {
    const marked = products.filter((p) => p.featured)
    const list = marked.length > 0 ? marked : products.filter((p) => p.inStock)
    return list.slice(0, 8)
  }, [products])

  const why = [
    { icon: BadgeCheck, title: t('home.why1Title'), desc: t('home.why1Desc'), tone: 'brand' },
    { icon: Wrench, title: t('home.why2Title'), desc: t('home.why2Desc'), tone: 'gold' },
    { icon: Truck, title: t('home.why3Title'), desc: t('home.why3Desc'), tone: 'precision' },
    { icon: Zap, title: t('home.why4Title'), desc: t('home.why4Desc'), tone: 'brand' },
  ] as const

  const types = getProductTypeCards()

  return (
    <>
      <section className="relative overflow-hidden border-b border-border-subtle bg-canvas">
        <div className="absolute inset-0 hero-glow" />
        <div className="absolute inset-0 industrial-grid opacity-30" />
        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:items-center lg:px-8">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-border-subtle bg-canvas px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-brand shadow-sm">
              <span className="size-2 rounded-full bg-precision" />
              {L(siteContent.heroBadge)}
            </p>
            <h1 className="max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-charcoal text-balance md:text-5xl lg:text-6xl">
              {L(siteContent.heroTitle)}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-soft md:text-lg">
              {L(siteContent.heroSubtitle)}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/products"
                className="inline-flex min-h-12 items-center gap-2 rounded-md btn-brand-gradient px-6 text-sm font-bold text-canvas shadow-md transition-opacity hover:opacity-95"
              >
                {t('hero.ctaProducts')}
                <Arrow className="size-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex min-h-12 items-center gap-2 rounded-md border-2 border-charcoal bg-transparent px-6 text-sm font-bold text-charcoal transition-colors hover:bg-charcoal hover:text-canvas"
              >
                {t('hero.ctaContact')}
              </Link>
            </div>
          </div>

          <div className="relative hidden lg:block">
            <div className="absolute -inset-3 rounded-3xl bg-gradient-to-br from-brand/20 via-transparent to-precision/30 blur-xl" />
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-border-subtle bg-canvas card-engineered">
              <div className="absolute inset-0 industrial-grid opacity-20" />
              <div className="relative flex h-full flex-col justify-between p-8">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-obsidian px-3 py-1.5 text-xs font-bold text-precision shadow-sm">
                    5W-30 · 15W-40
                  </span>
                  <Car className="size-8 text-brand" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="text-sm font-semibold uppercase tracking-widest text-muted">
                    {locale === 'ar' ? 'نظام تزييت صناعي' : 'Industrial lube system'}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-charcoal">
                    {locale === 'ar' ? 'سيارات + شاحنات' : 'Cars + Trucks'}
                  </p>
                  <div className="mt-6 h-2 w-full overflow-hidden rounded-full bg-surface-silver">
                    <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-brand via-brand-gold to-precision" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-surface-silver/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            title={t('home.vehiclesTitle')}
            subtitle={t('home.vehiclesSubtitle')}
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <Link
              to="/products?vehicle=cars"
              className="group relative overflow-hidden rounded-xl border border-border-subtle bg-canvas p-6 card-engineered card-engineered-hover transition-all duration-300 hover:-translate-y-1 hover:border-brand"
            >
              <div className="absolute inset-y-0 start-0 w-1.5 bg-gradient-to-b from-brand to-brand-gold" />
              <Car className="size-9 text-brand" strokeWidth={1.5} />
              <h3 className="mt-4 text-xl font-extrabold text-charcoal">{t('home.cars')}</h3>
              <p className="mt-2 text-sm text-ink-soft">{t('home.carsDesc')}</p>
            </Link>
            <Link
              to="/products?vehicle=trucks"
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-obsidian p-6 shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <div className="absolute inset-0 industrial-grid-dark opacity-30" />
              <div className="absolute inset-y-0 start-0 w-1.5 bg-precision" />
              <Truck className="relative size-9 text-precision" strokeWidth={1.5} />
              <h3 className="relative mt-4 text-xl font-extrabold text-canvas">
                {t('home.trucks')}
              </h3>
              <p className="relative mt-2 text-sm text-silver">{t('home.trucksDesc')}</p>
            </Link>
          </div>

          <h3 className="mt-12 text-lg font-bold text-charcoal">{t('home.typesTitle')}</h3>
          <div className="mt-4 flex flex-wrap gap-2">
            {types.map((type) => (
              <Link
                key={type.id}
                to={`/products?category=${type.id}`}
                className="rounded-full border border-border-subtle bg-canvas px-4 py-2.5 text-sm font-semibold text-charcoal shadow-sm transition-colors hover:border-brand hover:text-brand"
              >
                {L(type.label)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          title={t('home.featuredTitle')}
          subtitle={t('home.featuredSubtitle')}
        />
        {loading ? (
          <p className="mt-8 text-ink-soft">{t('products.loading')}</p>
        ) : featured.length === 0 ? (
          <div className="mt-8">
            <EmptyCatalogState />
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpen={setSelected}
                />
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link
                to="/products"
                className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand hover:text-brand-gold"
              >
                {t('hero.ctaProducts')}
                <Arrow className="size-4" />
              </Link>
            </div>
          </>
        )}
      </section>

      <ViscosityGuide />

      <section className="relative overflow-hidden bg-obsidian">
        <div className="absolute inset-0 industrial-grid-dark opacity-35" />
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading
            title={L(siteContent.goalTitle)}
            subtitle={t('home.whySubtitle')}
            align="center"
            tone="dark"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {why.map((item) => (
              <div
                key={item.title}
                className="relative overflow-hidden rounded-xl border border-white/10 bg-charcoal/80 p-5 backdrop-blur-sm"
              >
                <item.icon
                  className={`size-7 ${
                    item.tone === 'precision'
                      ? 'text-precision'
                      : item.tone === 'gold'
                        ? 'text-brand-gold'
                        : 'text-brand'
                  }`}
                  strokeWidth={1.75}
                />
                <h3 className="mt-4 text-base font-bold text-canvas">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-silver">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductDetailModal
        product={selected}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
