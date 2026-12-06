import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu, X, ShoppingCart, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useStoreData } from '@/context/StoreDataContext'
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher'
import { ThemeToggle } from '@/components/common/ThemeToggle'

const links = [
  { to: '/', key: 'nav.home' },
  { to: '/products', key: 'nav.products' },
  { to: '/cart', key: 'nav.cart' },
  { to: '/about', key: 'nav.about' },
  { to: '/contact', key: 'nav.contact' },
] as const

export function Navbar() {
  const { t } = useLanguage()
  const { itemCount } = useCart()
  const { whatsappHref } = useStoreData()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [open])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-3.5 py-2 text-sm font-semibold transition-colors duration-200 ${
      isActive
        ? 'bg-brand text-white shadow-sm'
        : 'text-ink hover:bg-surface-silver hover:text-brand'
    }`

  return (
    <header className="sticky top-0 z-40 border-b border-border-subtle bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-md bg-gradient-to-br from-brand to-brand-gold shadow-[0_6px_16px_-6px_rgba(255,106,0,0.55)]">
            <span className="size-2.5 rounded-full bg-precision" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-extrabold text-ink">
              {t('brand.name')}
            </span>
            <span className="text-[11px] font-semibold tracking-wide text-brand">
              {t('brand.nameEn')}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className={linkClass}>
              {t(link.key)}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeToggle />
            <LanguageSwitcher />
          </div>

          <Link
            to="/cart"
            className="relative inline-flex size-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink transition-colors hover:border-brand hover:text-brand"
            aria-label={t('nav.cart')}
          >
            <ShoppingCart className="size-5" />
            {itemCount > 0 ? (
              <span className="absolute -top-1.5 -end-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold tabular-nums text-white">
                {itemCount > 99 ? '99+' : itemCount}
              </span>
            ) : null}
          </Link>

          <button
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-md border border-border-subtle bg-surface text-ink lg:hidden"
            aria-label={open ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-border-subtle bg-surface lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4" aria-label="Mobile">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                {t(link.key)}
              </NavLink>
            ))}
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-full btn-brand-gradient px-4 text-sm font-bold text-white"
              onClick={() => setOpen(false)}
            >
              <MessageCircle className="size-4" />
              WhatsApp
            </a>
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border-subtle pt-3 sm:hidden">
              <ThemeToggle />
              <LanguageSwitcher />
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  )
}
