import { useLanguage } from '@/context/LanguageContext'

interface LanguageSwitcherProps {
  className?: string
}

export function LanguageSwitcher({ className = '' }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLanguage()

  return (
    <div
      className={`inline-flex items-center rounded-md border border-border-subtle bg-canvas p-0.5 shadow-sm ${className}`}
      role="group"
      aria-label="Language"
    >
      <button
        type="button"
        onClick={() => setLocale('ar')}
        className={`min-h-10 min-w-12 rounded-sm px-3 text-sm font-semibold transition-colors duration-200 ${
          locale === 'ar'
            ? 'bg-brand text-canvas'
            : 'text-ink-soft hover:text-charcoal'
        }`}
      >
        عربي
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        className={`min-h-10 min-w-12 rounded-sm px-3 text-sm font-semibold transition-colors duration-200 ${
          locale === 'en'
            ? 'bg-brand text-canvas'
            : 'text-ink-soft hover:text-charcoal'
        }`}
      >
        EN
      </button>
    </div>
  )
}
