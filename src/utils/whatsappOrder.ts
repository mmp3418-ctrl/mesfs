import type {
  CartLine,
  CheckoutFormData,
  Locale,
  LoyaltyOrderReward,
  WhatsAppOrderPayload,
} from '@/types'
import { formatLyd } from '@/utils/money'
import { getWhatsAppOrderLink } from '@/services/contactService'
import { WHATSAPP_ORDER_NUMBER } from '@/config/contactConfig'

export function buildWhatsAppOrderPayload(
  form: CheckoutFormData,
  lines: CartLine[],
  totalLyd: number,
  locale: Locale,
  loyalty?: LoyaltyOrderReward | null,
): WhatsAppOrderPayload {
  return {
    customer: {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      area: form.area.trim(),
      address: form.address.trim(),
      notes: form.notes?.trim() || undefined,
    },
    items: lines.map((line) => ({
      productId: line.productId,
      name: line.product.name,
      brand: line.product.brand,
      quantity: line.quantity,
      unitPriceLyd: line.product.priceLyd,
      lineTotalLyd: line.lineTotalLyd,
    })),
    subtotalLyd: totalLyd,
    totalLyd,
    locale,
    createdAtIso: new Date().toISOString(),
    loyalty: loyalty
      ? {
          appliedCode: loyalty.appliedCode,
          pointsEarned: loyalty.pointsEarned,
          pointsBalance: loyalty.pointsBalance,
          issuedNextCode: loyalty.issuedNextCode,
        }
      : undefined,
  }
}

export function buildWhatsAppOrderMessage(
  form: CheckoutFormData,
  lines: CartLine[],
  totalLyd: number,
  locale: Locale,
  loyalty?: LoyaltyOrderReward | null,
): string {
  const payload = buildWhatsAppOrderPayload(form, lines, totalLyd, locale, loyalty)

  const header =
    locale === 'ar'
      ? 'طلب جديد من متجر المصفاة'
      : 'New Order from Al-Masfah Store'

  const customerBlock = [
    locale === 'ar' ? '—— بيانات العميل ——' : '—— Customer Details ——',
    `${locale === 'ar' ? 'الاسم' : 'Name'}: ${payload.customer.fullName}`,
    `${locale === 'ar' ? 'الهاتف' : 'Phone'}: ${payload.customer.phone}`,
    `${locale === 'ar' ? 'المنطقة' : 'Area'}: ${payload.customer.area}`,
    `${locale === 'ar' ? 'العنوان' : 'Address'}: ${payload.customer.address}`,
  ]

  if (payload.customer.notes) {
    customerBlock.push(
      `${locale === 'ar' ? 'ملاحظات' : 'Notes'}: ${payload.customer.notes}`,
    )
  }

  const itemsHeader =
    locale === 'ar' ? '—— المنتجات ——' : '—— Items ——'

  const itemLines = payload.items.map((item, index) => {
    const name = item.name[locale]
    const unit = formatLyd(item.unitPriceLyd, locale)
    const lineTotalText = formatLyd(item.lineTotalLyd, locale)
    return `${index + 1}. ${name}\n   × ${item.quantity} | ${unit} | ${locale === 'ar' ? 'الإجمالي' : 'Line'}: ${lineTotalText}`
  })

  const totalLine = `${locale === 'ar' ? 'الإجمالي الكلي' : 'Grand Total'}: ${formatLyd(payload.totalLyd, locale)}`

  const blocks = [
    header,
    '',
    ...customerBlock,
    '',
    itemsHeader,
    ...itemLines,
    '',
    totalLine,
  ]

  if (payload.loyalty) {
    const loyaltyHeader =
      locale === 'ar' ? '—— نقاط الولاء ——' : '—— Loyalty Points ——'
    blocks.push(
      '',
      loyaltyHeader,
      `${locale === 'ar' ? 'الكود المستخدم' : 'Applied Code'}: ${
        payload.loyalty.appliedCode ?? (locale === 'ar' ? 'لا يوجد' : 'None')
      }`,
      `${locale === 'ar' ? 'النقاط المكتسبة' : 'Points Earned'}: ${payload.loyalty.pointsEarned}`,
      `${locale === 'ar' ? 'رصيد النقاط' : 'Total Points Balance'}: ${payload.loyalty.pointsBalance}`,
      `${locale === 'ar' ? 'كود الطلب القادم' : 'New Code for Next Order'}: ${payload.loyalty.issuedNextCode}`,
    )
  }

  return blocks.join('\n')
}

export function openWhatsAppCheckout(
  form: CheckoutFormData,
  lines: CartLine[],
  totalLyd: number,
  locale: Locale,
  orderWhatsappNumber: string = WHATSAPP_ORDER_NUMBER,
  loyalty?: LoyaltyOrderReward | null,
): void {
  const message = buildWhatsAppOrderMessage(
    form,
    lines,
    totalLyd,
    locale,
    loyalty,
  )
  const url = getWhatsAppOrderLink(
    encodeURIComponent(message),
    orderWhatsappNumber,
  )
  window.open(url, '_blank', 'noopener,noreferrer')
}
