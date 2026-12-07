export type DbVehicleType = 'cars' | 'trucks' | 'both'
export type DbProductCategory = 'oils' | 'filters' | 'fluids' | 'services'

export interface DbProduct {
  id: string
  name_ar: string
  name_en: string
  description_ar: string | null
  description_en: string | null
  brand: string | null
  category: DbProductCategory
  vehicle_type: DbVehicleType
  price_lyd: number | string
  volume: string | null
  image_url: string | null
  is_featured: boolean | null
  in_stock: boolean | null
  sku: string | null
  sort_order: number | null
  created_at: string | null
  updated_at: string | null
}

export interface DbSiteContent {
  id: string
  hero_badge_ar: string | null
  hero_badge_en: string | null
  hero_title_ar: string | null
  hero_title_en: string | null
  hero_subtitle_ar: string | null
  hero_subtitle_en: string | null
  goal_title_ar: string | null
  goal_title_en: string | null
  goal_mission_ar: string | null
  goal_mission_en: string | null
  goal_vision_ar: string | null
  goal_vision_en: string | null
  goal_values_ar: string[] | null
  goal_values_en: string[] | null
  updated_at: string | null
}

export interface DbContactNumber {
  id: string
  number: string
  label_ar: string
  label_en: string
  wa_link_number?: string
}

export interface DbContactSettings {
  id: string
  order_whatsapp_number: string
  order_whatsapp_display: string
  whatsapp_numbers: DbContactNumber[] | null
  phone_numbers: DbContactNumber[] | null
  facebook_url: string | null
  location_ar: string | null
  location_en: string | null
  maps_url: string | null
  working_hours_ar: string | null
  working_hours_en: string | null
  updated_at: string | null
}

export interface DbLoyaltySettings {
  id: number
  min_redeem_points: number | string | null
  lyd_per_100_points: number | string | null
  points_per_10_lyd: number | string | null
  is_redemption_enabled: boolean | null
  updated_at: string | null
}

export interface DbLoyaltyCode {
  id: string
  code: string
  bonus_points: number | string | null
  multiplier: number | string | null
  min_order_amount: number | string | null
  is_single_use: boolean | null
  is_used: boolean | null
  is_active: boolean | null
  issued_for_order_ref: string | null
  used_by_customer: string | null
  used_at: string | null
  created_at: string | null
}

export interface DbLoyaltyLedger {
  id: string
  order_ref: string
  customer_name: string | null
  customer_phone: string | null
  order_subtotal: number | string | null
  base_points: number | null
  bonus_points: number | null
  total_points_earned: number | null
  applied_code: string | null
  issued_next_code: string | null
  status: string | null
  notes: string | null
  created_at: string | null
}

export interface Database {
  public: {
    Tables: {
      products: {
        Row: DbProduct
        Insert: Partial<DbProduct> &
          Pick<DbProduct, 'name_ar' | 'name_en' | 'category' | 'vehicle_type' | 'price_lyd'>
        Update: Partial<DbProduct>
      }
      site_content: {
        Row: DbSiteContent
        Insert: Partial<DbSiteContent> & Pick<DbSiteContent, 'id'>
        Update: Partial<DbSiteContent>
      }
      contact_settings: {
        Row: DbContactSettings
        Insert: Partial<DbContactSettings> & Pick<DbContactSettings, 'id'>
        Update: Partial<DbContactSettings>
      }
      loyalty_settings: {
        Row: DbLoyaltySettings
        Insert: Partial<DbLoyaltySettings> & Pick<DbLoyaltySettings, 'id'>
        Update: Partial<DbLoyaltySettings>
      }
      loyalty_codes: {
        Row: DbLoyaltyCode
        Insert: Partial<DbLoyaltyCode> & Pick<DbLoyaltyCode, 'code'>
        Update: Partial<DbLoyaltyCode>
      }
      loyalty_ledger: {
        Row: DbLoyaltyLedger
        Insert: Partial<DbLoyaltyLedger> & Pick<DbLoyaltyLedger, 'order_ref'>
        Update: Partial<DbLoyaltyLedger>
      }
    }
  }
}
