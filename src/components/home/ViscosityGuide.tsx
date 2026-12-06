import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Car, Truck, Droplets } from 'lucide-react'
import { useLanguage } from '@/context/LanguageContext'
import { SectionHeading } from '@/components/common/SectionHeading'

type GuideTab = 'car' | 'truck'

const CAR_GRADES = [
  {
    grade: '0W-20',
    ar: 'محركات حديثة عالية الكفاءة · استهلاك وقود أفضل',
    en: 'Modern high-efficiency engines · better fuel economy',
  },
  {
    grade: '5W-30',
    ar: 'الخيار الأشهر لسيارات الركاب · حماية متوازنة',
    en: 'Most common passenger-car grade · balanced protection',
  },
  {
    grade: '10W-40',
    ar: 'مناخات حارة ومركبات بقطع مسافات عالية',
    en: 'Hot climates & higher-mileage vehicles',
  },
] as const

const TRUCK_GRADES = [
  {
    grade: '15W-40',
    ar: 'معيار الديزل الثقيل للأساطيل والشاحنات',
    en: 'Heavy-duty diesel standard for fleets & trucks',
  },
  {
    grade: '20W-50',
    ar: 'أحمال قاسية ودرجات حرارة تشغيل مرتفعة',
    en: 'Severe loads & elevated operating temperatures',
  },
] as const

export function ViscosityGuide() {
  const { locale, t } = useLanguage()
  const [tab, setTab] = useState<GuideTab>('car')
  const grades = tab === 'car' ? CAR_GRADES : TRUCK_GRADES

  return (
    <section className="bg-surface-silver/70">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading
          title={t('guide.title')}
          subtitle={t('guide.subtitle')}
        />

        <div className="mt-8 inline-flex rounded-full border border-border-subtle bg-canvas p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab('car')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
              tab === 'car'
                ? 'bg-brand text-canvas'
                : 'text-charcoal hover:text-brand'
            }`}
          >
            <Car className="size-4" />
            {t('guide.cars')}
          </button>
          <button
            type="button"
            onClick={() => setTab('truck')}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors ${
              tab === 'truck'
                ? 'bg-obsidian text-precision'
                : 'text-charcoal hover:text-brand'
            }`}
          >
            <Truck className="size-4" />
            {t('guide.trucks')}
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {grades.map((item) => (
            <Link
              key={item.grade}
              to={`/products?q=${encodeURIComponent(item.grade)}`}
              className={`group relative overflow-hidden rounded-xl border p-5 card-engineered transition-all duration-300 hover:-translate-y-1 ${
                tab === 'truck'
                  ? 'border-white/10 bg-obsidian hover:border-precision/50'
                  : 'border-border-subtle bg-canvas hover:border-brand'
              }`}
            >
              <div
                className={`absolute inset-y-0 start-0 w-1.5 ${
                  tab === 'truck'
                    ? 'bg-precision'
                    : 'bg-gradient-to-b from-brand to-brand-gold'
                }`}
              />
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`rounded-full px-3 py-1 font-mono text-sm font-extrabold ${
                    tab === 'truck'
                      ? 'bg-precision text-obsidian'
                      : 'bg-brand/10 text-brand'
                  }`}
                >
                  {item.grade}
                </span>
                <Droplets
                  className={`size-5 ${tab === 'truck' ? 'text-precision' : 'text-brand'}`}
                  strokeWidth={1.75}
                />
              </div>
              <p
                className={`mt-4 text-sm leading-relaxed ${
                  tab === 'truck' ? 'text-silver' : 'text-ink-soft'
                }`}
              >
                {locale === 'ar' ? item.ar : item.en}
              </p>
              <p
                className={`mt-4 text-xs font-bold ${
                  tab === 'truck' ? 'text-precision' : 'text-brand'
                }`}
              >
                {t('guide.searchCta')} →
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
