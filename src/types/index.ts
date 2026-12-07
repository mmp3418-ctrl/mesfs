export type Locale = 'ar' | 'en'

export type VehicleType = 'cars' | 'trucks' | 'both'

export type ProductCategory = 'oils' | 'filters' | 'fluids' | 'services'

export type ProductGrade = 'synthetic' | 'semi_synthetic' | 'mineral' | 'heavy_duty' | 'standard'

export interface LocalizedString {
  ar: string
  en: string
}

export interface ProductSpecs {
  viscosity?: string
  apiRating?: string
  aceaRating?: string
  volume: string
  compatibleVehicles: LocalizedString
}

/** Storefront product model mapped from Supabase `products`. Prices are whole LYD integers. */
export interface Product {
  id: string
  sku: string | null
  name: LocalizedString
  description: LocalizedString
  category: ProductCategory
  vehicleType: VehicleType
  grade: ProductGrade
  brand: string
  priceLyd: number
  featured: boolean
  inStock: boolean
  sortOrder: number
  imageUrl: string | null
  specs: ProductSpecs
  imageAccent: 'brand' | 'gold' | 'precision'
}

export interface CartItem {
  productId: string
  quantity: number
}

export interface CartLine extends CartItem {
  product: Product
  lineTotalLyd: number
}

export interface CheckoutFormData {
  fullName: string
  phone: string
  area: string
  address: string
  notes?: string
}

export interface LoyaltyCodeInfo {
  id?: string
  code: string
  bonusPoints: number
  multiplier: number
  minOrderAmount: number
  isSingleUse: boolean
  isUsed: boolean
  isActive: boolean
  source: 'remote' | 'local'
}

export interface LoyaltySettings {
  minRedeemPoints: number
  lydPer100Points: number
  pointsPer10Lyd: number
  isRedemptionEnabled: boolean
}

export interface LoyaltyPreview {
  subtotalLyd: number
  payableLyd: number
  basePoints: number
  bonusPoints: number
  totalPoints: number
  pointsRedeemed: number
  discountLyd: number
  projectedBalance: number
  appliedCode: string | null
  multiplier: number
}

export interface LoyaltyHistoryEntry {
  orderRef: string
  customerName: string
  pointsEarned: number
  pointsRedeemed: number
  discountLyd: number
  appliedCode: string | null
  issuedNextCode: string | null
  at: string
}

export interface LoyaltyLocalState {
  pointsBalance: number
  pointsRedeemedTotal: number
  lastPhone: string | null
  history: LoyaltyHistoryEntry[]
  lastIssuedCode: string | null
  issuedCodes: string[]
  usedCodes: string[]
}

export interface LoyaltyOrderReward {
  orderRef: string
  appliedCode: string | null
  basePoints: number
  bonusPoints: number
  pointsEarned: number
  pointsRedeemed: number
  discountLyd: number
  pointsBalance: number
  /** Present only when balance >= min_redeem_points after the order. */
  issuedNextCode: string | null
  codeUnlocked: boolean
  pointsToThreshold: number
  minRedeemPoints: number
  customerName: string
  customerPhone: string
}

export interface WhatsAppOrderPayload {
  customer: CheckoutFormData
  items: Array<{
    productId: string
    name: LocalizedString
    brand: string
    quantity: number
    unitPriceLyd: number
    lineTotalLyd: number
  }>
  subtotalLyd: number
  totalLyd: number
  locale: Locale
  createdAtIso: string
  loyalty?: {
    appliedCode: string | null
    pointsEarned: number
    pointsRedeemed: number
    discountLyd: number
    pointsBalance: number
    issuedNextCode: string | null
    codeUnlocked: boolean
    pointsToThreshold: number
    minRedeemPoints: number
  }
}

export interface ContactSlot {
  id: string
  label: LocalizedString
  value: string
  href: string
  type: 'whatsapp' | 'phone' | 'facebook' | 'email'
  waLinkNumber?: string
}

export interface BusinessHours {
  days: LocalizedString
  hours: LocalizedString
}

export interface ContactConfig {
  orderWhatsappNumber: string
  orderWhatsappDisplay: string
  whatsapp: ContactSlot[]
  phones: ContactSlot[]
  facebook: ContactSlot
  location: {
    city: LocalizedString
    address: LocalizedString
    mapsUrl: string
    mapEmbedUrl?: string
  }
  hours: BusinessHours[]
}

export interface SiteContent {
  id: string
  heroBadge: LocalizedString
  heroTitle: LocalizedString
  heroSubtitle: LocalizedString
  goalTitle: LocalizedString
  goalMission: LocalizedString
  goalVision: LocalizedString
  goalValues: {
    ar: string[]
    en: string[]
  }
}

export interface CategoryOption {
  id: ProductCategory | 'all'
  label: LocalizedString
}

export interface VehicleOption {
  id: VehicleType | 'all'
  label: LocalizedString
}

export type ToastTone = 'success' | 'info' | 'accent'

export interface ToastItem {
  id: string
  message: string
  tone?: ToastTone
}
