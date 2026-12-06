import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { ContactConfig, Product, SiteContent } from '@/types'
import { supabase } from '@/lib/supabase'
import { getProducts } from '@/services/productService'
import { getSiteContent, DEFAULT_SITE_CONTENT } from '@/services/siteContentService'
import {
  getContactConfig,
  getPrimaryWhatsAppHref,
} from '@/services/contactService'
import { fallbackContactConfig } from '@/services/mappers'

interface StoreDataContextValue {
  products: Product[]
  siteContent: SiteContent
  contact: ContactConfig
  loading: boolean
  error: string | null
  refreshAll: () => Promise<void>
  whatsappHref: string
}

const StoreDataContext = createContext<StoreDataContextValue | null>(null)

export function StoreDataProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [siteContent, setSiteContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT)
  const [contact, setContact] = useState<ContactConfig>(fallbackContactConfig())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const refreshAll = useCallback(async () => {
    setError(null)
    try {
      const [nextProducts, nextContent, nextContact] = await Promise.all([
        getProducts(),
        getSiteContent(),
        getContactConfig(),
      ])
      setProducts(nextProducts)
      setSiteContent(nextContent)
      setContact(nextContact)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Store sync failed'
      console.error('[StoreData]', message)
      setError(message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshAll()
  }, [refreshAll])

  useEffect(() => {
    const channel = supabase
      .channel('al-masfah-storefront')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          void getProducts()
            .then(setProducts)
            .catch((err) => console.error('[realtime products]', err))
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_content' },
        () => {
          void getSiteContent()
            .then(setSiteContent)
            .catch((err) => console.error('[realtime site_content]', err))
        },
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'contact_settings' },
        () => {
          void getContactConfig()
            .then(setContact)
            .catch((err) => console.error('[realtime contact_settings]', err))
        },
      )
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') {
          console.warn('[StoreData] Realtime channel error — falling back to polling-less fetch on focus')
        }
      })

    const onFocus = () => {
      void refreshAll()
    }
    window.addEventListener('focus', onFocus)

    return () => {
      window.removeEventListener('focus', onFocus)
      void supabase.removeChannel(channel)
    }
  }, [refreshAll])

  const value = useMemo<StoreDataContextValue>(
    () => ({
      products,
      siteContent,
      contact,
      loading,
      error,
      refreshAll,
      whatsappHref: getPrimaryWhatsAppHref(contact.orderWhatsappNumber),
    }),
    [products, siteContent, contact, loading, error, refreshAll],
  )

  return (
    <StoreDataContext.Provider value={value}>{children}</StoreDataContext.Provider>
  )
}

export function useStoreData(): StoreDataContextValue {
  const ctx = useContext(StoreDataContext)
  if (!ctx) {
    throw new Error('useStoreData must be used within StoreDataProvider')
  }
  return ctx
}
