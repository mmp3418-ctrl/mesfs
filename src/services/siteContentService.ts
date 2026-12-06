import type { SiteContent } from '@/types'
import type { DbSiteContent } from '@/types/database'
import { supabase } from '@/lib/supabase'
import { mapDbSiteContent } from '@/services/mappers'

export const DEFAULT_SITE_CONTENT: SiteContent = {
  id: 'main_content',
  heroBadge: {
    ar: 'زيوت وفلاتر أصلية للسيارات والشاحنات',
    en: 'Genuine Oils & Filters for Cars & Trucks',
  },
  heroTitle: {
    ar: 'حماية هندسية فائقة لمحركات السيارات والشاحنات',
    en: 'Precision Engine Protection for Cars & Heavy Trucks',
  },
  heroSubtitle: {
    ar: 'نوفر أفضل زيوت المحركات والفلاتر المعتمدة مع خدمة تغيير احترافية في زليتن.',
    en: 'Supplying certified lubricants and filters with expert oil-change service in Zliten.',
  },
  goalTitle: {
    ar: 'هدفنا في المصفاة',
    en: 'Our Goal at Al-Masfah',
  },
  goalMission: {
    ar: 'إطالة عمر المحركات وتقليل الأعطال عبر توفير منتجات أصلية بمعايير عالمية وخدمة موثوقة للأفراد والأساطيل.',
    en: 'Extending engine lifespan and minimizing downtime with genuine products and reliable fleet & driver service.',
  },
  goalVision: {
    ar: 'أن نكون المرجع الأول في ليبيا لزيوت وفلاتر السيارات والشاحنات الثقيلة.',
    en: 'To be Libya’s leading reference for passenger car and heavy-duty truck oils and filters.',
  },
  goalValues: {
    ar: [
      'موثوقية وجودة أصلية 100%',
      'دقة اختيار اللزوجة والفلاتر',
      'سرعة الخدمة ودعم الأساطيل',
    ],
    en: [
      '100% Genuine Quality & Trust',
      'Exact Viscosity & Filter Matching',
      'Fast Service & Fleet Support',
    ],
  },
}

export async function getSiteContent(): Promise<SiteContent> {
  const { data, error } = await supabase
    .from('site_content')
    .select('*')
    .eq('id', 'main_content')
    .maybeSingle()

  if (error) {
    console.error('[siteContentService] fetch failed:', error.message)
    return DEFAULT_SITE_CONTENT
  }

  if (!data) return DEFAULT_SITE_CONTENT
  return mapDbSiteContent(data as DbSiteContent)
}
