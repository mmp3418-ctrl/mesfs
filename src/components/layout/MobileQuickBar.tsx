import { Link, useLocation } from 'react-router-dom'
import { Home, Package, ShoppingCart, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useCart } from '@/context/CartContext'
import { useStoreData } from '@/context/StoreDataContext'

const items = [
  { to: '/', key: 'nav.home', icon: Home, end: true },
  { to: '/products', key: 'nav.products', icon: Package, end: false },
  { to: '/cart', key: 'nav.cart', icon: ShoppingCart, end: false },
] as const

export function MobileQuickBar() {
  const { t } = useLanguage()
  const { itemCount } = useCart()
  const { whatsappHref } = useStoreData()
  const location = useLocation()

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border-subtle bg-canvas/95 backdrop-blur-md sm:hidden"
      aria-label="Quick actions"
    >
      <div className="mx-auto flex max-w-lg items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = item.end
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to)
          const Icon = item.icon
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
                active ? 'text-brand' : 'text-ink-soft'
              }`}
            >
              <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
              <span>{t(item.key)}</span>
              {item.to === '/cart' && itemCount > 0 ? (
                <span className="absolute top-1.5 end-[28%] flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-bold text-white">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              ) : null}
            </Link>
          )
        })}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-brand"
        >
          <MessageCircle className="size-5" strokeWidth={2} />
          <span>WhatsApp</span>
        </a>
      </div>
    </nav>
  )
}
