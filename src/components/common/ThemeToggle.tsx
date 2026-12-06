import { Moon, Sun } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useLanguage } from '@/context/LanguageContext'

interface ThemeToggleProps {
  className?: string
}

export function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme()
  const { t } = useLanguage()

  return (
    <div
      className={`inline-flex items-center rounded-md border border-border-subtle bg-surface p-0.5 shadow-sm ${className}`}
      role="group"
      aria-label={t('theme.label')}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        className={`inline-flex size-10 items-center justify-center rounded-sm transition-colors duration-200 ${
          theme === 'light'
            ? 'bg-brand text-white'
            : 'text-ink-soft hover:text-ink'
        }`}
        aria-label={t('theme.light')}
        aria-pressed={theme === 'light'}
      >
        <Sun className="size-4" strokeWidth={2} />
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        className={`inline-flex size-10 items-center justify-center rounded-sm transition-colors duration-200 ${
          theme === 'dark'
            ? 'bg-brand text-white'
            : 'text-ink-soft hover:text-ink'
        }`}
        aria-label={t('theme.dark')}
        aria-pressed={theme === 'dark'}
      >
        <Moon className="size-4" strokeWidth={2} />
      </button>
    </div>
  )
}
