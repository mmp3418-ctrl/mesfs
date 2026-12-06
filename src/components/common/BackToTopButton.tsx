import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'

export function BackToTopButton() {
  const { t } = useLanguage()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  if (!visible) return null

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-20 end-4 z-40 inline-flex size-12 items-center justify-center rounded-full bg-brand text-canvas shadow-lg transition-transform duration-200 hover:scale-105 hover:bg-brand-gold sm:bottom-6 sm:end-6"
      aria-label={t('ux.backToTop')}
    >
      <ArrowUp className="size-5" strokeWidth={2.25} />
    </button>
  )
}
