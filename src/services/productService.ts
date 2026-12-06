import type {
  CategoryOption,
  Product,
  ProductCategory,
  VehicleOption,
  VehicleType,
} from '@/types'
import type { DbProduct } from '@/types/database'
import { supabase } from '@/lib/supabase'
import { mapDbProduct } from '@/services/mappers'

function sortProducts(items: Product[]): Product[] {
  return [...items].sort((a, b) => {
    if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder
    return a.name.en.localeCompare(b.name.en)
  })
}

async function fetchProductRows(): Promise<DbProduct[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('[productService] getProducts failed:', error.message)
    throw error
  }

  return (data ?? []) as DbProduct[]
}

export async function getProducts(): Promise<Product[]> {
  const rows = await fetchProductRows()
  return sortProducts(rows.map(mapDbProduct))
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('is_featured', true)
    .order('sort_order', { ascending: true })

  if (error) {
    console.error('[productService] getFeaturedProducts failed:', error.message)
    throw error
  }

  const featured = ((data ?? []) as DbProduct[]).map(mapDbProduct)
  if (featured.length > 0) return sortProducts(featured)

  // Fallback: show latest active products if none are marked featured yet
  const all = await getProducts()
  return all.filter((p) => p.inStock).slice(0, 8)
}

export async function getProductById(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    console.error('[productService] getProductById failed:', error.message)
    throw error
  }

  return data ? mapDbProduct(data as DbProduct) : null
}

export async function addProduct(input: {
  id?: string
  name: Product['name']
  description: Product['description']
  brand: string
  category: ProductCategory
  vehicleType: VehicleType
  priceLyd: number
  volume?: string
  imageUrl?: string | null
  featured?: boolean
  inStock?: boolean
  sku?: string | null
  sortOrder?: number
}): Promise<Product> {
  const payload = {
    id: input.id,
    name_ar: input.name.ar,
    name_en: input.name.en,
    description_ar: input.description.ar,
    description_en: input.description.en,
    brand: input.brand,
    category: input.category,
    vehicle_type: input.vehicleType,
    price_lyd: Math.max(0, Math.trunc(input.priceLyd)),
    volume: input.volume ?? null,
    image_url: input.imageUrl ?? null,
    is_featured: input.featured ?? false,
    in_stock: input.inStock ?? true,
    sku: input.sku ?? null,
    sort_order: input.sortOrder ?? 0,
  }

  const { data, error } = await supabase
    .from('products')
    .insert(payload)
    .select('*')
    .single()

  if (error) throw error
  return mapDbProduct(data as DbProduct)
}

export async function updateProduct(
  id: string,
  patch: Partial<{
    name: Product['name']
    description: Product['description']
    brand: string
    category: ProductCategory
    vehicleType: VehicleType
    priceLyd: number
    volume: string
    imageUrl: string | null
    featured: boolean
    inStock: boolean
    sku: string | null
    sortOrder: number
  }>,
): Promise<Product | null> {
  const payload: Record<string, unknown> = {}
  if (patch.name) {
    payload.name_ar = patch.name.ar
    payload.name_en = patch.name.en
  }
  if (patch.description) {
    payload.description_ar = patch.description.ar
    payload.description_en = patch.description.en
  }
  if (patch.brand !== undefined) payload.brand = patch.brand
  if (patch.category !== undefined) payload.category = patch.category
  if (patch.vehicleType !== undefined) payload.vehicle_type = patch.vehicleType
  if (patch.priceLyd !== undefined) {
    payload.price_lyd = Math.max(0, Math.trunc(patch.priceLyd))
  }
  if (patch.volume !== undefined) payload.volume = patch.volume
  if (patch.imageUrl !== undefined) payload.image_url = patch.imageUrl
  if (patch.featured !== undefined) payload.is_featured = patch.featured
  if (patch.inStock !== undefined) payload.in_stock = patch.inStock
  if (patch.sku !== undefined) payload.sku = patch.sku
  if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder

  const { data, error } = await supabase
    .from('products')
    .update(payload)
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) throw error
  return data ? mapDbProduct(data as DbProduct) : null
}

export async function deleteProduct(id: string): Promise<boolean> {
  const { error, count } = await supabase
    .from('products')
    .delete({ count: 'exact' })
    .eq('id', id)

  if (error) throw error
  return (count ?? 0) > 0
}

export interface ProductFilters {
  vehicleType?: VehicleType | 'all'
  category?: ProductCategory | 'all'
  query?: string
}

export async function searchProducts(
  filters: ProductFilters = {},
): Promise<Product[]> {
  const all = await getProducts()
  const { vehicleType = 'all', category = 'all', query = '' } = filters
  const q = query.trim().toLowerCase()

  return all.filter((product) => {
    if (vehicleType !== 'all') {
      if (product.vehicleType !== vehicleType && product.vehicleType !== 'both') {
        return false
      }
    }

    if (category !== 'all' && product.category !== category) return false

    if (!q) return true

    const haystack = [
      product.name.ar,
      product.name.en,
      product.brand,
      product.sku ?? '',
      product.specs.viscosity ?? '',
      product.specs.volume,
      product.category,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(q)
  })
}

export function getVehicleOptions(): VehicleOption[] {
  return [
    { id: 'all', label: { ar: 'الكل', en: 'All' } },
    { id: 'cars', label: { ar: 'سيارات', en: 'Cars' } },
    { id: 'trucks', label: { ar: 'شاحنات', en: 'Trucks' } },
    { id: 'both', label: { ar: 'سيارات وشاحنات', en: 'Both' } },
  ]
}

export function getCategoryOptions(): CategoryOption[] {
  return [
    { id: 'all', label: { ar: 'كل الفئات', en: 'All Categories' } },
    { id: 'oils', label: { ar: 'زيوت', en: 'Oils' } },
    { id: 'filters', label: { ar: 'فلاتر', en: 'Filters' } },
    { id: 'fluids', label: { ar: 'سوائل', en: 'Fluids' } },
    { id: 'services', label: { ar: 'خدمات', en: 'Services' } },
  ]
}

export function getProductTypeCards() {
  return [
    {
      id: 'oils' as const,
      label: { ar: 'زيوت المحركات', en: 'Engine Oils' },
      hint: { ar: 'تخليقي · شبه تخليقي · ثقيل', en: 'Synthetic · Semi · Heavy Duty' },
    },
    {
      id: 'filters' as const,
      label: { ar: 'فلاتر', en: 'Filters' },
      hint: { ar: 'زيت · هواء · وقود', en: 'Oil · Air · Fuel' },
    },
    {
      id: 'fluids' as const,
      label: { ar: 'سوائل وإضافات', en: 'Fluids & Additives' },
      hint: { ar: 'ATF · سوائل تبريد', en: 'ATF · Coolants' },
    },
    {
      id: 'services' as const,
      label: { ar: 'خدمات التزييت', en: 'Oil Services' },
      hint: { ar: 'تغيير زيت احترافي', en: 'Professional oil change' },
    },
  ]
}
