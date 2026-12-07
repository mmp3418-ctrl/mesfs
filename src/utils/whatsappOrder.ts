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
  subtotalLyd: number,
  locale: Locale,
  loyalty?: LoyaltyOrderReward | null,
): WhatsAppOrderPayload {
  const discountLyd = loyalty?.discountLyd ?? 0
  const totalLyd = Math.max(0, Math.trunc(subtotalLyd) - Math.max(0, discountLyd))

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
    subtotalLyd: Math.max(0, Math.trunc(subtotalLyd)),
    totalLyd,
    locale,
    createdAtIso: new Date().toISOString(),
    loyalty: loyalty
      ? {
          appliedCode: loyalty.appliedCode,
          pointsEarned: loyalty.pointsEarned,
          pointsRedeemed: loyalty.pointsRedeemed,
          discountLyd: loyalty.discountLyd,
          pointsBalance: loyalty.pointsBalance,
          issuedNextCode: loyalty.codeUnlocked ? loyalty.issuedNextCode : null,
          codeUnlocked: loyalty.codeUnlocked,
          pointsToThreshold: loyalty.pointsToThreshold,
          minRedeemPoints: loyalty.minRedeemPoints,
        }
      : undefined,
  }
}

export function buildWhatsAppOrderMessage(
  form: CheckoutFormData,
  lines: CartLine[],
  subtotalLyd: number,
  locale: Locale,
  loyalty?: LoyaltyOrderReward | null,
): string {
  const payload = buildWhatsAppOrderPayload(
    form,
    lines,
    subtotalLyd,
    locale,
    loyalty,
  )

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

  const totalsBlock = [
    `${locale === 'ar' ? 'المجموع الفرعي' : 'Subtotal'}: ${formatLyd(payload.subtotalLyd, locale)}`,
  ]
  if (payload.loyalty && payload.loyalty.discountLyd > 0) {
    totalsBlock.push(
      `${locale === 'ar' ? 'خصم النقاط' : 'Points discount'}: −${formatLyd(payload.loyalty.discountLyd, locale)}`,
    )
  }
  totalsBlock.push(
    `${locale === 'ar' ? 'الإجمالي الكلي' : 'Grand Total'}: ${formatLyd(payload.totalLyd, locale)}`,
  )

  const blocks = [
    header,
    '',
    ...customerBlock,
    '',
    itemsHeader,
    ...itemLines,
    '',
    ...totalsBlock,
  ]

  if (payload.loyalty) {
    const loyaltyHeader =
      locale === 'ar' ? '—— نقاط الولاء ——' : '—— Loyalty Points ——'
    blocks.push('', loyaltyHeader)

    if (payload.loyalty.appliedCode) {
      blocks.push(
        `${locale === 'ar' ? 'الكود المستخدم' : 'Applied Code'}: ${payload.loyalty.appliedCode}`,
      )
    }

    if (payload.loyalty.pointsRedeemed > 0) {
      blocks.push(
        `${locale === 'ar' ? 'النقاط المستبدلة' : 'Points Redeemed'}: ${payload.loyalty.pointsRedeemed}`,
        `${locale === 'ar' ? 'قيمة الخصم بالنقاط' : 'Points Discount Value'}: ${formatLyd(payload.loyalty.discountLyd, locale)}`,
      )
    }

    blocks.push(
      `${locale === 'ar' ? 'النقاط المكتسبة' : 'Points Earned'}: ${payload.loyalty.pointsEarned}`,
      `${locale === 'ar' ? 'الرصيد الحالي/المتبقي' : 'Current / Remaining Balance'}: ${payload.loyalty.pointsBalance}`,
    )

    if (payload.loyalty.codeUnlocked && payload.loyalty.issuedNextCode) {
      blocks.push(
        `${locale === 'ar' ? 'كود الخصم المتاح' : 'Unlocked Discount Code'}: ${payload.loyalty.issuedNextCode}`,
      )
    } else {
      blocks.push(
        locale === 'ar'
          ? `متبقي للوصول إلى ${payload.loyalty.minRedeemPoints} نقطة: ${payload.loyalty.pointsToThreshold}`
          : `Points remaining to ${payload.loyalty.minRedeemPoints}: ${payload.loyalty.pointsToThreshold}`,
      )
    }
  }

  return blocks.join('\n')
}

export function openWhatsAppCheckout(
  form: CheckoutFormData,
  lines: CartLine[],
  subtotalLyd: number,
  locale: Locale,
  orderWhatsappNumber: string = WHATSAPP_ORDER_NUMBER,
  loyalty?: LoyaltyOrderReward | null,
): void {
  const message = buildWhatsAppOrderMessage(
    form,
    lines,
    subtotalLyd,
    locale,
    loyalty,
  )
  const url = getWhatsAppOrderLink(
    encodeURIComponent(message),
    orderWhatsappNumber,
  )
  window.open(url, '_blank', 'noopener,noreferrer')
}
