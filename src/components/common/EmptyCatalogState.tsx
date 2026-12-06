import { Link } from 'react-router-dom'
import { PackageOpen, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

interface EmptyCatalogStateProps {
  className?: string
  /** Show secondary contact CTA (useful on products page). */
  showContact?: boolean
}

export function EmptyCatalogState({
  className = '',
  showContact = true,
}: EmptyCatalogStateProps) {
  const { t } = useLanguage()

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-dashed border-border-subtle bg-canvas px-6 py-14 text-center card-engineered ${className}`}
      role="status"
    >
      <div className="absolute inset-0 industrial-grid opacity-20" />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />

      <div className="relative mx-auto flex max-w-lg flex-col items-center">
        <span className="inline-flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand ring-1 ring-brand/25">
          <PackageOpen className="size-7" strokeWidth={1.75} />
        </span>

        <h3 className="mt-5 text-xl font-extrabold text-charcoal">
          {t('catalog.emptyTitle')}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft md:text-base">
          {t('catalog.emptyMessage')}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex min-h-11 items-center justify-center rounded-md btn-brand-gradient px-5 text-sm font-bold text-canvas shadow-sm"
          >
            {t('catalog.browseCta')}
          </Link>
          {showContact ? (
            <Link
              to="/contact"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md border-2 border-charcoal px-5 text-sm font-bold text-charcoal transition-colors hover:bg-charcoal hover:text-canvas"
            >
              <MessageCircle className="size-4" />
              {t('catalog.contactCta')}
            </Link>
          ) : null}
        </div>
      </div>
    </div>
  )
}
