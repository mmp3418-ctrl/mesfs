import type { ContactConfig } from '@/types'
import type { DbContactSettings } from '@/types/database'
import { supabase } from '@/lib/supabase'
import { fallbackContactConfig, mapDbContactSettings } from '@/services/mappers'
import {
  WHATSAPP_ORDER_NUMBER,
  WHATSAPP_ORDER_DISPLAY,
} from '@/config/contactConfig'

export { WHATSAPP_ORDER_NUMBER, WHATSAPP_ORDER_DISPLAY }

export async function getContactConfig(): Promise<ContactConfig> {
  const { data, error } = await supabase
    .from('contact_settings')
    .select('*')
    .eq('id', 'main_contact')
    .maybeSingle()

  if (error) {
    console.error('[contactService] fetch failed:', error.message)
    return fallbackContactConfig()
  }

  if (!data) return fallbackContactConfig()
  return mapDbContactSettings(data as DbContactSettings)
}

export function getWhatsAppOrderLink(
  encodedText: string,
  orderWhatsappNumber = WHATSAPP_ORDER_NUMBER,
): string {
  const number = orderWhatsappNumber.replace(/\D/g, '') || WHATSAPP_ORDER_NUMBER
  return `https://wa.me/${number}?text=${encodedText}`
}

export function getPrimaryWhatsAppHref(
  orderWhatsappNumber = WHATSAPP_ORDER_NUMBER,
): string {
  const number = orderWhatsappNumber.replace(/\D/g, '') || WHATSAPP_ORDER_NUMBER
  return `https://wa.me/${number}`
}
