import { ShieldCheck, Crosshair, ClipboardCheck, Sparkles } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { useStoreData } from '@/context/StoreDataContext'
import { SectionHeading } from '@/components/common/SectionHeading'

export function AboutPage() {
  const { locale, t, L } = useLanguage()
  const { siteContent } = useStoreData()

  const primaryValues =
    locale === 'ar' ? siteContent.goalValues.ar : siteContent.goalValues.en
  const fallbackValues =
    locale === 'ar' ? siteContent.goalValues.en : siteContent.goalValues.ar
  const values = primaryValues.length > 0 ? primaryValues : fallbackValues

  const standards = [
    {
      icon: ShieldCheck,
      title: t('about.std1Title'),
      desc: t('about.std1Desc'),
      accent: 'from-brand to-brand-gold',
    },
    {
      icon: Crosshair,
      title: t('about.std2Title'),
      desc: t('about.std2Desc'),
      accent: 'from-brand-gold to-precision',
    },
    {
      icon: ClipboardCheck,
      title: t('about.std3Title'),
      desc: t('about.std3Desc'),
      accent: 'from-precision to-brand',
    },
  ]

  return (
    <div className="bg-surface-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading title={L(siteContent.goalTitle)} />

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <article className="relative overflow-hidden rounded-xl border border-border-subtle bg-surface p-6 card-engineered md:p-8">
            <div className="absolute inset-y-0 start-0 w-1.5 bg-gradient-to-b from-brand to-brand-gold" />
            <p className="text-xs font-bold uppercase tracking-wider text-brand">
              {t('about.visionTitle')}
            </p>
            <p className="mt-4 text-lg leading-relaxed text-ink md:text-xl">
              {L(siteContent.goalVision)}
            </p>
          </article>
          <article className="relative overflow-hidden rounded-xl border border-white/10 bg-obsidian p-6 shadow-lg md:p-8">
            <div className="absolute inset-0 industrial-grid-dark opacity-25" />
            <div className="absolute inset-y-0 start-0 w-1.5 bg-precision" />
            <p className="relative text-xs font-bold uppercase tracking-wider text-precision">
              {t('about.missionTitle')}
            </p>
            <p className="relative mt-4 text-lg leading-relaxed text-white md:text-xl">
              {L(siteContent.goalMission)}
            </p>
          </article>
        </div>

        {values.length > 0 ? (
          <div className="mt-12">
            <h3 className="text-lg font-extrabold text-ink">
              {locale === 'ar' ? 'قيمنا' : 'Our values'}
            </h3>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {values.map((value) => (
                <div
                  key={value}
                  className="rounded-xl border border-border-subtle bg-surface p-5 card-engineered"
                >
                  <Sparkles className="size-5 text-brand" />
                  <p className="mt-3 text-sm font-semibold leading-relaxed text-ink">
                    {value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-16">
          <SectionHeading title={t('about.standardsTitle')} />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {standards.map((item) => (
              <div
                key={item.title}
                className="relative overflow-hidden rounded-xl border border-border-subtle bg-surface p-6 card-engineered"
              >
                <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accent}`} />
                <item.icon className="size-8 text-brand" strokeWidth={1.75} />
                <h3 className="mt-4 text-base font-extrabold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-16 overflow-hidden rounded-2xl border border-white/10 bg-obsidian">
          <div className="absolute inset-0 industrial-grid-dark opacity-30" />
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-brand via-brand-gold to-precision" />
          <div className="relative px-6 py-12 text-center md:px-12">
            <p className="text-2xl font-extrabold text-white md:text-3xl">
              <span className="text-brand">{t('brand.name')}</span>
              <span className="mx-2 text-silver">|</span>
              {t('brand.nameEn')}
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-silver">{t('brand.tagline')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
