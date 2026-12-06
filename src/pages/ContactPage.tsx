import {
  MessageCircle,
  Phone,
  Share2,
  MapPin,
  Clock,
  ExternalLink,
  Copy,
  Map,
} from 'lucide-react'
import type { ContactSlot } from '@/types'
import { useLanguage } from '@/context/LanguageContext'
import { useStoreData } from '@/context/StoreDataContext'
import { useToast } from '@/context/ToastContext'
import { SectionHeading } from '@/components/common/SectionHeading'
import { copyText } from '@/utils/clipboard'
import type { ReactNode } from 'react'

export function ContactPage() {
  const { t, L } = useLanguage()
  const { contact, loading } = useStoreData()
  const { pushToast } = useToast()

  const handleCopy = async (value: string) => {
    const ok = await copyText(value)
    pushToast(
      ok ? t('toast.copied') : t('toast.copyFailed'),
      ok ? 'accent' : 'info',
    )
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <p className="text-ink-soft">{t('common.loading')}</p>
      </div>
    )
  }

  return (
    <div className="bg-surface-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <SectionHeading title={t('contact.title')} subtitle={t('contact.subtitle')} />

        <ContactGroup
          title={t('contact.whatsapp')}
          icon={<MessageCircle className="size-5 text-brand" />}
          slots={contact.whatsapp}
          accent="whatsapp"
          onCopy={handleCopy}
          t={t}
          L={L}
        />

        <ContactGroup
          title={t('contact.phones')}
          icon={<Phone className="size-5 text-charcoal" />}
          slots={contact.phones}
          accent="phone"
          onCopy={handleCopy}
          t={t}
          L={L}
        />

        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-charcoal">
            <Share2 className="size-5 text-brand" />
            {t('contact.facebook')}
          </h2>
          <a
            href={contact.facebook.href}
            target="_blank"
            rel="noopener noreferrer"
            className="relative mt-4 flex max-w-xl items-center justify-between gap-4 overflow-hidden rounded-xl border border-white/10 bg-obsidian p-5 shadow-lg transition-transform hover:-translate-y-1"
          >
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-precision via-brand to-brand-gold" />
            <div>
              <p className="text-sm font-bold text-canvas">
                {L(contact.facebook.label)}
              </p>
              <p className="mt-1 text-sm text-silver">{contact.facebook.value}</p>
            </div>
            <span className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md btn-brand-gradient px-4 text-sm font-bold text-canvas">
              {t('contact.openFacebook')}
              <ExternalLink className="size-3.5" />
            </span>
          </a>
        </section>

        <section className="mt-12">
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-charcoal">
            <MapPin className="size-5 text-brand" />
            {t('contact.location')}
          </h2>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
            <div className="relative overflow-hidden rounded-xl border border-border-subtle bg-canvas p-5 card-engineered">
              <div className="absolute inset-y-0 start-0 w-1.5 bg-gradient-to-b from-brand to-charcoal" />
              <p className="text-xs font-bold uppercase tracking-wider text-brand">
                {L(contact.location.city)}
              </p>
              <p className="mt-2 text-base font-bold text-charcoal">
                {L(contact.location.address)}
              </p>

              <div className="mt-6">
                <p className="flex items-center gap-2 text-sm font-bold text-charcoal">
                  <Clock className="size-4 text-brand" />
                  {t('contact.hours')}
                </p>
                <ul className="mt-3 space-y-2">
                  {contact.hours.map((row) => (
                    <li
                      key={L(row.days) + L(row.hours)}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle py-2 text-sm last:border-b-0"
                    >
                      <span className="text-ink-soft">{L(row.days)}</span>
                      <span className="tabular-nums font-semibold text-charcoal">
                        {L(row.hours)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={contact.location.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-md btn-brand-gradient px-4 text-sm font-bold text-canvas shadow-sm"
              >
                <Map className="size-4" />
                {t('contact.openMaps')}
              </a>
            </div>

            <div className="overflow-hidden rounded-xl border border-border-subtle bg-surface-silver shadow-sm">
              {contact.location.mapEmbedUrl ? (
                <iframe
                  title={L(contact.location.city)}
                  src={contact.location.mapEmbedUrl}
                  className="h-64 w-full min-h-64 border-0 lg:h-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              ) : (
                <div className="flex min-h-64 items-center justify-center p-6 text-center">
                  <p className="text-sm text-muted">{t('contact.mapPlaceholder')}</p>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

function ContactGroup({
  title,
  icon,
  slots,
  accent,
  onCopy,
  t,
  L,
}: {
  title: string
  icon: ReactNode
  slots: ContactSlot[]
  accent: 'whatsapp' | 'phone'
  onCopy: (value: string) => void
  t: (key: string) => string
  L: (value: { ar: string; en: string }) => string
}) {
  return (
    <section className="mt-10">
      <h2 className="flex items-center gap-2 text-lg font-extrabold text-charcoal">
        {icon}
        {title}
      </h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {slots.map((slot) => {
          const isPlaceholder = slot.value === '—'
          return (
            <div
              key={slot.id}
              className={`relative flex flex-col overflow-hidden rounded-xl border border-border-subtle bg-canvas p-5 card-engineered ${
                isPlaceholder ? 'opacity-70' : ''
              }`}
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 ${
                  accent === 'whatsapp'
                    ? 'bg-gradient-to-r from-brand to-brand-gold'
                    : 'bg-gradient-to-r from-charcoal to-silver'
                }`}
              />
              <span className="text-sm font-bold text-charcoal">{L(slot.label)}</span>
              <span
                className={`mt-2 tabular-nums text-lg font-extrabold ${
                  accent === 'whatsapp' ? 'text-brand' : 'text-charcoal'
                }`}
              >
                {slot.value}
              </span>
              <div className="mt-4 flex flex-wrap gap-2">
                {!isPlaceholder ? (
                  <>
                    <a
                      href={slot.href}
                      target={accent === 'whatsapp' ? '_blank' : undefined}
                      rel={
                        accent === 'whatsapp'
                          ? 'noopener noreferrer'
                          : undefined
                      }
                      className={`inline-flex min-h-10 items-center gap-1.5 rounded-md px-3 text-sm font-bold text-canvas ${
                        accent === 'whatsapp'
                          ? 'btn-brand-gradient'
                          : 'bg-charcoal hover:bg-obsidian'
                      }`}
                    >
                      {accent === 'whatsapp'
                        ? t('contact.openChat')
                        : t('contact.call')}
                      <ExternalLink className="size-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => onCopy(slot.value)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-md border border-border-subtle px-3 text-sm font-semibold text-charcoal hover:border-brand hover:text-brand"
                    >
                      <Copy className="size-3.5" />
                      {t('contact.copy')}
                    </button>
                  </>
                ) : (
                  <span className="text-xs font-semibold text-muted">
                    {t('contact.slotReady')}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
