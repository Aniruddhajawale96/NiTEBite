import { useCallback, useEffect, useMemo, useState } from 'react'
import { menuApi } from '../lib/api'
import type { CategoryWithItemsResponse, MenuItemResponse } from '../types/api'
import { toSlug } from '../data/menu'

export const DEFAULT_DELIVERY_FEE = 49

export interface MenuViewItem {
  id: string
  slug: string
  name: string
  price: number
  image: string | null
  badge?: string
  bestseller: boolean
  spicy: boolean
  is_veg: boolean
  description: string
  categoryId: string
  categoryLabel: string
}

export interface MenuViewCategory {
  id: string
  label: string
  items: MenuViewItem[]
}

export interface UseMenuResult {
  categories: MenuViewCategory[]
  loading: boolean
  error: string | null
  deliveryFee: number
  reload: () => void
}

function normalizeImage(imageUrl: string | null): string | null {
  if (!imageUrl) return null
  const trimmed = imageUrl.trim()
  return trimmed || null
}

function deriveBadge(item: MenuItemResponse): string | undefined {
  if (item.is_bestseller) return 'POPULAR'
  if (item.is_spicy) return 'HOT'
  return undefined
}

function toViewItem(item: MenuItemResponse, category: CategoryWithItemsResponse): MenuViewItem {
  return {
    id: item.id,
    slug: toSlug(item.name),
    name: item.name,
    price: Number(item.price),
    image: normalizeImage(item.image_url),
    badge: deriveBadge(item),
    bestseller: Boolean(item.is_bestseller),
    spicy: Boolean(item.is_spicy),
    is_veg: Boolean(item.is_veg),
    description: item.description || '',
    categoryId: category.id,
    categoryLabel: category.name,
  }
}

export function useMenu(): UseMenuResult {
  const [rawCategories, setRawCategories] = useState<CategoryWithItemsResponse[]>([])
  const [deliveryFee, setDeliveryFee] = useState<number>(DEFAULT_DELIVERY_FEE)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.all([menuApi.getFullMenu(), menuApi.getConfig().catch(() => null)])
      .then(([menu, config]) => {
        if (cancelled) return
        setRawCategories(Array.isArray(menu) ? menu : [])
        if (config && typeof config.delivery_fee === 'number' && Number.isFinite(config.delivery_fee)) {
          setDeliveryFee(config.delivery_fee)
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setRawCategories([])
        setError(err instanceof Error ? err.message : 'Failed to load menu')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [version])

  const categories = useMemo<MenuViewCategory[]>(
    () =>
      rawCategories
        .map((cat) => ({
          id: cat.id,
          label: cat.name,
          items: (cat.items || [])
            .filter((item) => item.is_available !== false)
            .map((item) => toViewItem(item, cat)),
        }))
        .filter((cat) => cat.items.length > 0),
    [rawCategories]
  )

  return { categories, loading, error, deliveryFee, reload }
}
