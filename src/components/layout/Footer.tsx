import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/BrandLogo'
import { useLanguage } from '@/context/LanguageContext'
import { useStoreData } from '@/context/StoreDataContext'

export function Footer() {
  const { t, L } = useLanguage()
  const { contact } = useStoreData()
  const year = new Date().getFullYear()

  const quick = [
    { to: '/', label: t('nav.home') },
    { to: '/products', label: t('nav.products') },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ]

  const primaryPhone = contact.phones[0]?.value
  const primaryWa = contact.orderWhatsappDisplay

  return (
    <footer className="relative mt-auto overflow-hidden bg-obsidian">
      <div className="absolute inset-0 industrial-grid-dark opacity-40" />
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3 lg:px-8">
        <div>
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandLogo size="md" onDark />
            <span className="flex flex-col leading-tight">
              <span className="text-lg font-extrabold text-white">
                {t('brand.name')}
              </span>
              <span className="text-sm font-semibold text-brand-gold">
                {t('brand.nameEn')}
              </span>
            </span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-silver">
            {t('brand.tagline')}
          </p>
          <p className="mt-4 text-sm font-semibold text-precision">
            {L(contact.location.address)}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
            {t('footer.quick')}
          </h3>
          <ul className="mt-3 space-y-2">
            {quick.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-silver transition-colors hover:text-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-muted">
            {t('footer.contact')}
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-silver">
            <li className="tabular-nums">WhatsApp: {primaryWa}</li>
            {primaryPhone ? (
              <li className="tabular-nums">
                {t('contact.call')}: {primaryPhone}
              </li>
            ) : null}
            <li>
              <a
                href={contact.facebook.href}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand hover:text-brand-gold"
              >
                Facebook
              </a>
            </li>
          </ul>
          <Link
            to="/contact"
            className="mt-3 inline-block text-sm font-semibold text-precision hover:text-brand-gold"
          >
            {t('nav.contact')}
          </Link>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-4 text-center text-xs text-muted sm:px-6 lg:px-8">
          © {year} {t('brand.name')} | {t('brand.nameEn')}. {t('footer.rights')}.
        </p>
      </div>
    </footer>
  )
}
