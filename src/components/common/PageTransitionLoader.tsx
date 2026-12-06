import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'
import { BrandLogo } from '@/components/BrandLogo'

const MIN_VISIBLE_MS = 420

export function PageTransitionLoader() {
  const location = useLocation()
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)
  const [progressKey, setProgressKey] = useState(0)

  useEffect(() => {
    setVisible(true)
    setProgressKey((k) => k + 1)
    const timer = window.setTimeout(() => setVisible(false), MIN_VISIBLE_MS)
    return () => window.clearTimeout(timer)
  }, [location.pathname])

  if (!visible) return null

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-canvas/90 backdrop-blur-md animate-loader-fade"
      role="status"
      aria-live="polite"
      aria-label={t('common.loading')}
    >
      <div
        key={progressKey}
        className="absolute inset-x-0 top-0 h-1 origin-left bg-brand animate-loader-progress"
      />

      <div className="flex flex-col items-center gap-4 px-6">
        <div className="relative">
          <div
            className="pointer-events-none absolute -inset-3 rounded-2xl bg-gradient-to-br from-brand/20 via-brand-gold/10 to-precision/20 blur-md"
            aria-hidden
          />
          <BrandLogo size="lg" className="relative" />
        </div>

        <p className="text-sm font-bold tracking-wide text-ink">
          <span className="text-brand">{t('brand.name')}</span>
          <span className="mx-1.5 text-silver">|</span>
          <span>{t('brand.nameEn')}</span>
        </p>
      </div>
    </div>
  )
}
