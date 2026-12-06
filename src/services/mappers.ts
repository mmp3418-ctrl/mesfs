import type {
  ContactConfig,
  ContactSlot,
  Product,
  ProductCategory,
  ProductGrade,
  SiteContent,
  VehicleType,
} from '@/types'
import type { DbContactSettings, DbProduct, DbSiteContent } from '@/types/database'
import { resolveMediaUrl } from '@/lib/supabase'
import {
  FACEBOOK_PAGE_URL,
  GOOGLE_MAPS_SEARCH_URL,
  PHONE_DIRECT_DISPLAY,
  PHONE_DIRECT_HREF,
  WHATSAPP_ORDER_DISPLAY,
  WHATSAPP_ORDER_NUMBER,
} from '@/config/contactConfig'

const VEHICLE_TYPES = new Set<VehicleType>(['cars', 'trucks', 'both'])
const CATEGORIES = new Set<ProductCategory>(['oils', 'filters', 'fluids', 'services'])

function toIntLyd(value: number | string | null | undefined): number {
  const n = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(n)) return 0
  return Math.max(0, Math.trunc(Number(n)))
}

export function extractViscosity(...texts: Array<string | null | undefined>): string | undefined {
  for (const text of texts) {
    if (!text) continue
    const match = text.match(/\b(\d{1,2})\s*W\s*-?\s*(\d{2})\b/i)
    if (match) return `${match[1]}W-${match[2]}`
  }
  return undefined
}

function mapVehicleType(raw: string | null | undefined): VehicleType {
  if (raw === 'car') return 'cars'
  if (raw === 'truck') return 'trucks'
  if (raw && VEHICLE_TYPES.has(raw as VehicleType)) return raw as VehicleType
  return 'both'
}

function mapCategory(raw: string | null | undefined): ProductCategory {
  if (raw === 'engine_oil' || raw === 'oil') return 'oils'
  if (raw === 'oil_filter' || raw === 'air_filter' || raw === 'fuel_filter') return 'filters'
  if (raw === 'transmission_fluid' || raw === 'additive') return 'fluids'
  if (raw && CATEGORIES.has(raw as ProductCategory)) return raw as ProductCategory
  return 'oils'
}

function inferGrade(category: ProductCategory, vehicleType: VehicleType, viscosity?: string): ProductGrade {
  if (category === 'services') return 'standard'
  if (vehicleType === 'trucks') return 'heavy_duty'
  if (viscosity?.startsWith('0W') || viscosity?.startsWith('5W')) return 'synthetic'
  if (viscosity?.startsWith('10W')) return 'semi_synthetic'
  return 'standard'
}

function accentFor(category: ProductCategory, vehicleType: VehicleType): Product['imageAccent'] {
  if (vehicleType === 'trucks') return 'precision'
  if (category === 'filters') return 'gold'
  if (category === 'services') return 'brand'
  return 'brand'
}

export function mapDbProduct(row: DbProduct): Product {
  const category = mapCategory(row.category)
  const vehicleType = mapVehicleType(row.vehicle_type)
  const viscosity = extractViscosity(row.name_en, row.name_ar, row.sku, row.volume)
  const grade = inferGrade(category, vehicleType, viscosity)
  const volume = (row.volume ?? '').trim() || '—'

  return {
    id: row.id,
    sku: row.sku,
    name: {
      ar: row.name_ar?.trim() || row.name_en?.trim() || 'منتج',
      en: row.name_en?.trim() || row.name_ar?.trim() || 'Product',
    },
    description: {
      ar: row.description_ar?.trim() || row.description_en?.trim() || '',
      en: row.description_en?.trim() || row.description_ar?.trim() || '',
    },
    category,
    vehicleType,
    grade,
    brand: row.brand?.trim() || 'Al-Masfah',
    priceLyd: toIntLyd(row.price_lyd),
    featured: Boolean(row.is_featured),
    inStock: row.in_stock !== false,
    sortOrder: Number.isFinite(Number(row.sort_order)) ? Number(row.sort_order) : 0,
    imageUrl: resolveMediaUrl(row.image_url),
    specs: {
      viscosity,
      volume,
      compatibleVehicles: {
        ar:
          vehicleType === 'cars'
            ? 'سيارات الركاب'
            : vehicleType === 'trucks'
              ? 'الشاحنات والمعدات الثقيلة'
              : 'سيارات وشاحنات',
        en:
          vehicleType === 'cars'
            ? 'Passenger cars'
            : vehicleType === 'trucks'
              ? 'Trucks & heavy duty'
              : 'Cars & trucks',
      },
    },
    imageAccent: accentFor(category, vehicleType),
  }
}

export function mapDbSiteContent(row: DbSiteContent): SiteContent {
  const badgeAr = row.hero_badge_ar?.trim() || ''
  const badgeEn = row.hero_badge_en?.trim() || ''
  const titleAr = row.hero_title_ar?.trim() || ''
  const titleEn = row.hero_title_en?.trim() || ''
  const subtitleAr = row.hero_subtitle_ar?.trim() || ''
  const subtitleEn = row.hero_subtitle_en?.trim() || ''
  const goalTitleAr = row.goal_title_ar?.trim() || ''
  const goalTitleEn = row.goal_title_en?.trim() || ''
  const missionAr = row.goal_mission_ar?.trim() || ''
  const missionEn = row.goal_mission_en?.trim() || ''
  const visionAr = row.goal_vision_ar?.trim() || ''
  const visionEn = row.goal_vision_en?.trim() || ''
  const valuesAr = Array.isArray(row.goal_values_ar) ? row.goal_values_ar : []
  const valuesEn = Array.isArray(row.goal_values_en) ? row.goal_values_en : []

  return {
    id: row.id,
    heroBadge: {
      ar: badgeAr || badgeEn || 'المصفاة | Al-Masfah',
      en: badgeEn || badgeAr || 'Al-Masfah',
    },
    heroTitle: {
      ar: titleAr || titleEn || 'تزييت دقيق. حماية بلا تنازل.',
      en: titleEn || titleAr || 'Precision lubrication. Zero compromise.',
    },
    heroSubtitle: {
      ar:
        subtitleAr ||
        subtitleEn ||
        'زيوت وفلاتر أصلية لسيارات الركاب والشاحنات الثقيلة.',
      en:
        subtitleEn ||
        subtitleAr ||
        'Authentic oils and filters for passenger cars and heavy-duty trucks.',
    },
    goalTitle: {
      ar: goalTitleAr || goalTitleEn || 'هدفنا',
      en: goalTitleEn || goalTitleAr || 'Our Goal',
    },
    goalMission: {
      ar: missionAr || missionEn,
      en: missionEn || missionAr,
    },
    goalVision: {
      ar: visionAr || visionEn,
      en: visionEn || visionAr,
    },
    goalValues: {
      ar: valuesAr.length > 0 ? valuesAr : valuesEn,
      en: valuesEn.length > 0 ? valuesEn : valuesAr,
    },
  }
}

function toWhatsAppSlot(item: {
  id: string
  number: string
  label_ar: string
  label_en: string
  wa_link_number?: string
}): ContactSlot {
  const wa = (item.wa_link_number || item.number).replace(/\D/g, '')
  const intl = wa.startsWith('218') ? wa : wa.replace(/^0/, '218')
  return {
    id: item.id,
    label: { ar: item.label_ar, en: item.label_en },
    value: item.number,
    href: `https://wa.me/${intl}`,
    type: 'whatsapp',
    waLinkNumber: intl,
  }
}

function toPhoneSlot(item: {
  id: string
  number: string
  label_ar: string
  label_en: string
}): ContactSlot {
  const digits = item.number.replace(/\D/g, '')
  return {
    id: item.id,
    label: { ar: item.label_ar, en: item.label_en },
    value: item.number,
    href: `tel:${digits || item.number}`,
    type: 'phone',
  }
}

export function mapDbContactSettings(row: DbContactSettings): ContactConfig {
  const orderNumber =
    row.order_whatsapp_number?.replace(/\D/g, '') || WHATSAPP_ORDER_NUMBER
  const orderDisplay = row.order_whatsapp_display || WHATSAPP_ORDER_DISPLAY

  const whatsapp = (row.whatsapp_numbers ?? []).map(toWhatsAppSlot)
  if (whatsapp.length === 0) {
    whatsapp.push(
      toWhatsAppSlot({
        id: 'wa-primary',
        number: orderDisplay,
        label_ar: 'واتساب الطلبات',
        label_en: 'Orders WhatsApp',
        wa_link_number: orderNumber,
      }),
    )
  }

  const phones = (row.phone_numbers ?? []).map(toPhoneSlot)
  if (phones.length === 0) {
    phones.push(
      toPhoneSlot({
        id: 'tel-direct',
        number: PHONE_DIRECT_DISPLAY,
        label_ar: 'اتصال مباشر',
        label_en: 'Direct Call',
      }),
    )
  }

  const locationAr = row.location_ar?.trim() || 'زليتن - ليبيا'
  const locationEn = row.location_en?.trim() || 'Zliten - Libya'
  const mapsUrl = row.maps_url?.trim() || GOOGLE_MAPS_SEARCH_URL
  const hoursAr = row.working_hours_ar?.trim() || 'السبت - الخميس: 8:00 ص - 9:00 م'
  const hoursEn = row.working_hours_en?.trim() || 'Sat - Thu: 8:00 AM - 9:00 PM'

  return {
    orderWhatsappNumber: orderNumber,
    orderWhatsappDisplay: orderDisplay,
    whatsapp,
    phones,
    facebook: {
      id: 'fb-page',
      label: { ar: 'صفحة فيسبوك الرسمية', en: 'Official Facebook Page' },
      value: 'المصفاة | Al-Masfah',
      href: row.facebook_url?.trim() || FACEBOOK_PAGE_URL,
      type: 'facebook',
    },
    location: {
      city: { ar: 'زليتن', en: 'Zliten' },
      address: { ar: locationAr, en: locationEn },
      mapsUrl,
      mapEmbedUrl:
        'https://maps.google.com/maps?q=Zliten,Libya&t=&z=13&ie=UTF8&iwloc=&output=embed',
    },
    hours: [
      {
        days: { ar: 'ساعات العمل', en: 'Working hours' },
        hours: { ar: hoursAr, en: hoursEn },
      },
    ],
  }
}

export function fallbackContactConfig(): ContactConfig {
  return mapDbContactSettings({
    id: 'main_contact',
    order_whatsapp_number: WHATSAPP_ORDER_NUMBER,
    order_whatsapp_display: WHATSAPP_ORDER_DISPLAY,
    whatsapp_numbers: [
      {
        id: 'wa-1',
        number: WHATSAPP_ORDER_DISPLAY,
        label_ar: 'واتساب الطلبات الرئيسي',
        label_en: 'Main Orders WhatsApp',
        wa_link_number: WHATSAPP_ORDER_NUMBER,
      },
    ],
    phone_numbers: [
      {
        id: 'tel-1',
        number: PHONE_DIRECT_DISPLAY,
        label_ar: 'رقم التواصل المباشر',
        label_en: 'Direct Call Line',
      },
    ],
    facebook_url: FACEBOOK_PAGE_URL,
    location_ar: 'زليتن - ليبيا',
    location_en: 'Zliten - Libya',
    maps_url: GOOGLE_MAPS_SEARCH_URL,
    working_hours_ar: 'السبت - الخميس: 8:00 ص - 9:00 م',
    working_hours_en: 'Sat - Thu: 8:00 AM - 9:00 PM',
    updated_at: null,
  })
}

// Keep unused import referenced for tel fallback href clarity
void PHONE_DIRECT_HREF
