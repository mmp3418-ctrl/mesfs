import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '@/context/LanguageContext'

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
      className="fixed inset-0 z-[100] flex items-center justify-center bg-white/90 backdrop-blur-md animate-loader-fade"
      role="status"
      aria-live="polite"
      aria-label={t('common.loading')}
    >
      <div
        key={progressKey}
        className="absolute inset-x-0 top-0 h-1 origin-left bg-brand animate-loader-progress"
      />

      <div className="flex flex-col items-center gap-4 px-6">
        <div className="relative size-16">
          <svg
            viewBox="0 0 64 64"
            className="absolute inset-0 size-16 animate-loader-spin"
            aria-hidden
          >
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="#C0C0C0"
              strokeWidth="3"
              opacity="0.45"
            />
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="url(#loaderGradient)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray="48 120"
            />
            <defs>
              <linearGradient id="loaderGradient" x1="0" y1="0" x2="64" y2="64">
                <stop stopColor="#FF6A00" />
                <stop offset="0.55" stopColor="#FFA500" />
                <stop offset="1" stopColor="#FFD000" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute inset-0 m-auto flex size-7 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-gold shadow-[0_0_18px_rgba(255,106,0,0.35)]">
            <span className="size-2.5 rounded-full bg-precision" />
          </span>
        </div>

        <p className="text-sm font-bold tracking-wide text-charcoal">
          <span className="text-brand">{t('brand.name')}</span>
          <span className="mx-1.5 text-silver">|</span>
          <span>{t('brand.nameEn')}</span>
        </p>
      </div>
    </div>
  )
}
