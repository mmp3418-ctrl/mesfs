import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  console.error(
    '[Al-Masfah] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in environment.',
  )
}

export const SUPABASE_URL = url ?? ''
export const STORAGE_BUCKET =
  import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'al-masfah-media'

export const supabase = createClient(
  SUPABASE_URL || 'https://placeholder.supabase.co',
  anonKey || 'placeholder',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    realtime: {
      params: {
        eventsPerSecond: 8,
      },
    },
  },
)

/** Resolve a storage path or absolute URL to a public media URL. */
export function resolveMediaUrl(pathOrUrl: string | null | undefined): string | null {
  if (!pathOrUrl) return null
  const value = pathOrUrl.trim()
  if (!value) return null
  if (/^https?:\/\//i.test(value)) return value
  const cleaned = value.replace(/^\/+/, '')
  return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${cleaned}`
}
