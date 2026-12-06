import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartItem, CartLine } from '@/types'
import { useStoreData } from '@/context/StoreDataContext'
import { lineTotal, sumTotals } from '@/utils/money'

const STORAGE_KEY = 'almasfah_cart'

interface CartContextValue {
  items: CartItem[]
  lines: CartLine[]
  itemCount: number
  subtotalLyd: number
  totalLyd: number
  isHydrated: boolean
  addItem: (productId: string, quantity?: number) => void
  setQuantity: (productId: string, quantity: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function readStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter(
        (item): item is CartItem =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as CartItem).productId === 'string' &&
          typeof (item as CartItem).quantity === 'number',
      )
      .map((item) => ({
        productId: item.productId,
        quantity: Math.max(1, Math.trunc(item.quantity)),
      }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, loading } = useStoreData()
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
      /* ignore */
    }
  }, [items])

  // Drop cart lines for products removed from catalog after admin deletes
  useEffect(() => {
    if (loading) return
    const ids = new Set(products.map((p) => p.id))
    setItems((prev) => {
      if (prev.length === 0) return prev
      const next = prev.filter((item) => ids.has(item.productId))
      return next.length === prev.length ? prev : next
    })
  }, [products, loading])

  const addItem = useCallback((productId: string, quantity = 1) => {
    const qty = Math.max(1, Math.trunc(quantity))
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: i.quantity + qty }
            : i,
        )
      }
      return [...prev, { productId, quantity: qty }]
    })
  }, [])

  const setQuantity = useCallback((productId: string, quantity: number) => {
    const qty = Math.trunc(quantity)
    setItems((prev) => {
      if (qty <= 0) return prev.filter((i) => i.productId !== productId)
      return prev.map((i) =>
        i.productId === productId ? { ...i, quantity: qty } : i,
      )
    })
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const lines = useMemo<CartLine[]>(() => {
    return items
      .map((item) => {
        const product = products.find((p) => p.id === item.productId)
        if (!product) return null
        return {
          ...item,
          product,
          lineTotalLyd: lineTotal(product.priceLyd, item.quantity),
        }
      })
      .filter((line): line is CartLine => line !== null)
  }, [items, products])

  const itemCount = useMemo(
    () => items.reduce((acc, i) => acc + i.quantity, 0),
    [items],
  )

  const subtotalLyd = useMemo(
    () => sumTotals(lines.map((l) => l.lineTotalLyd)),
    [lines],
  )

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      lines,
      itemCount,
      subtotalLyd,
      totalLyd: subtotalLyd,
      isHydrated: !loading,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      lines,
      itemCount,
      subtotalLyd,
      loading,
      addItem,
      setQuantity,
      removeItem,
      clearCart,
    ],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider')
  }
  return ctx
}
