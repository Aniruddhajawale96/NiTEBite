import React, { useEffect, useRef, useState } from 'react'
import { useCart } from '../../context/CartContext'
import { type FlattenedMenuItem, toPriceInt, toSlug } from '../../data/menu'
import { formatINR } from '../../lib/api'

export interface CartableItem {
  id?: string
  slug?: string
  name: string
  price: string | number
  image?: string | null
  img?: string | null
  badge?: string | null
  categoryLabel?: string
  spicy?: boolean
  bestseller?: boolean
  is_veg?: boolean
  description?: string
}

interface AddToCartControlProps {
  item: CartableItem
  className?: string
  size?: 'md' | 'lg'
}

/**
 * Reusable "+ ADD" / "− qty +" stepper button bound to CartContext.
 */
export function AddToCartControl({ item, className = '', size = 'md' }: AddToCartControlProps) {
  const { items, add, inc, dec } = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const slug = item.slug || toSlug(item.name)
  const cartItem = items.find((i) => i.id === slug)
  const qty = cartItem?.qty || 0

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    add({
      id: slug,
      name: item.name,
      price: typeof item.price === 'number' ? item.price : toPriceInt(item.price),
      image: item.image || item.img || null,
      badge: item.badge || null,
      menuItemId: item.id,
    })
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 900)
  }

  const handleDec = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    dec(slug)
  }

  const handleInc = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    inc(slug)
  }

  const hClass = size === 'lg' ? 'min-h-[48px] text-[15px]' : 'min-h-[38px] text-[13px]'

  if (qty > 0) {
    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className={`flex items-center justify-between overflow-hidden rounded-full bg-ink text-cream transition-transform duration-150 ${hClass} ${className}`}
      >
        <button
          type="button"
          onClick={handleDec}
          aria-label={`Decrease ${item.name} quantity`}
          className="flex h-full min-w-[42px] cursor-pointer items-center justify-center border-0 bg-transparent px-3 font-body text-[18px] font-bold leading-none text-cream transition-colors duration-150 hover:bg-nb-red active:scale-95"
        >
          −
        </button>
        <span
          className="px-2 font-body text-[13px] font-bold tracking-[0.06em] uppercase tabular-nums"
          aria-live="polite"
        >
          {justAdded ? '✓ ADDED' : `${qty} IN CART`}
        </span>
        <button
          type="button"
          onClick={handleInc}
          aria-label={`Increase ${item.name} quantity`}
          className="flex h-full min-w-[42px] cursor-pointer items-center justify-center border-0 bg-transparent px-3 font-body text-[18px] font-bold leading-none text-cream transition-colors duration-150 hover:bg-nb-red active:scale-95"
        >
          +
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`Add ${item.name} to cart`}
      className={`flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-nb-red px-4 font-body font-bold leading-none tracking-[0.06em] text-cream transition-[background-color,transform] duration-[180ms] hover:bg-ink active:scale-[0.97] ${hClass} ${className}`}
    >
      + ADD TO CART
    </button>
  )
}

interface ProductModalProps {
  item: FlattenedMenuItem | CartableItem | null
  onClose: () => void
}

/**
 * Reactive Quick-View / Product Detail modal.
 */
export function ProductModal({ item, onClose }: ProductModalProps) {
  const closeRef = useRef<HTMLButtonElement | null>(null)
  const { items } = useCart()

  useEffect(() => {
    if (!item) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const t = setTimeout(() => closeRef.current?.focus(), 40)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      clearTimeout(t)
    }
  }, [item, onClose])

  if (!item) return null

  const isVeg = 'is_veg' in item ? item.is_veg : undefined
  const slug = item.slug || toSlug(item.name)
  const qty = items.find((i) => i.id === slug)?.qty || 0

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/55 p-5 backdrop-blur-[2px] max-[600px]:items-end max-[600px]:p-0"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pm-title"
        onClick={(e) => e.stopPropagation()}
        className="relative grid w-full max-w-[740px] grid-cols-[1fr_1.1fr] overflow-hidden rounded-[24px] bg-cream text-ink shadow-[0_32px_70px_-20px_rgba(0,0,0,0.45)] max-[680px]:grid-cols-1 max-[600px]:max-h-[90dvh] max-[600px]:overflow-y-auto max-[600px]:rounded-b-none"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-[2] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-cream/90 font-body text-[24px] leading-none text-ink shadow-sm transition-colors duration-150 hover:bg-ink hover:text-cream"
        >
          ×
        </button>

        <div className="relative flex min-h-[280px] items-center justify-center bg-card p-6 max-[680px]:min-h-[220px]">
          {item.badge && (
            <span className="absolute top-4 left-4 rounded-full bg-nb-red px-3 py-1.5 font-body text-[12px] font-bold leading-none tracking-[0.06em] text-cream uppercase">
              {item.badge}
            </span>
          )}
          {item.image ? (
            <img
              src={item.image}
              alt={item.name}
              className="block max-h-[260px] w-full max-w-[260px] object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.16)]"
            />
          ) : (
            <div className="grid aspect-[1.3] w-[72%] place-items-center rounded-full bg-white/45 font-body text-[13px] font-semibold tracking-[0.06em] text-muted uppercase">
              FRESHLY MADE
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-5 p-7 max-[600px]:p-6">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              {item.categoryLabel && (
                <span className="font-body text-[12px] font-bold tracking-[0.1em] text-muted uppercase">
                  {item.categoryLabel}
                </span>
              )}
              {isVeg !== undefined && (
                <span
                  className={`rounded-full px-2.5 py-0.5 font-body text-[11px] font-bold tracking-[0.06em] uppercase ${
                    isVeg ? 'bg-green-600/10 text-green-700' : 'bg-nb-red/10 text-nb-red'
                  }`}
                >
                  {isVeg ? 'VEG' : 'NON-VEG'}
                </span>
              )}
              {item.spicy && (
                <span className="rounded-full bg-nb-red/10 px-2.5 py-0.5 font-body text-[11px] font-bold tracking-[0.06em] text-nb-red uppercase">
                  SPICY
                </span>
              )}
              {item.bestseller && (
                <span className="rounded-full bg-mustard/50 px-2.5 py-0.5 font-body text-[11px] font-bold tracking-[0.06em] text-ink uppercase">
                  ★ BESTSELLER
                </span>
              )}
            </div>

            <h2
              id="pm-title"
              className="m-0 font-brand text-[clamp(26px,3vw,36px)] leading-[1.02] tracking-[-0.02em] text-ink uppercase"
            >
              {item.name}
            </h2>

            <p className="mt-2 mb-0 font-body text-[24px] font-bold leading-none text-nb-red">
              {typeof item.price === 'number' ? formatINR(item.price) : item.price}
            </p>

            <p className="mt-4 mb-0 font-body text-[16px] font-light leading-[1.55] text-muted">
              {item.description || 'Cooked fresh to order with bold Nitebite flavors and zero shortcuts.'}
            </p>
          </div>

          <div className="flex flex-col gap-3 pt-2">
            <AddToCartControl item={item} size="lg" />
            {qty > 0 && (
              <a
                href="/cart"
                onClick={onClose}
                className="inline-flex min-h-[44px] w-full items-center justify-center rounded-full border-2 border-ink bg-transparent font-body text-[14px] font-semibold tracking-[0.04em] text-ink uppercase no-underline transition-colors duration-150 hover:bg-ink hover:text-cream"
              >
                GO TO CART ({qty}) →
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Floating Cart Bar shown when items are in cart (hidden on /cart and /checkout).
 */
export function FloatingCartBar({ currentPath }: { currentPath: string }) {
  const { count, subtotal } = useCart()
  if (count === 0 || currentPath === '/cart' || currentPath === '/checkout') {
    return null
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[990] flex justify-center px-4">
      <a
        href="/cart"
        className="pointer-events-auto flex w-full max-w-[460px] items-center justify-between gap-4 rounded-full border-2 border-ink bg-nb-red px-6 py-3.5 font-body text-cream no-underline shadow-[0_14px_30px_rgba(0,0,0,0.28)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-ink active:scale-[0.98]"
        aria-label={`View cart with ${count} items totaling ₹${subtotal}`}
      >
        <div className="flex items-center gap-3">
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-mustard px-2 font-body text-[13px] font-bold leading-none text-ink tabular-nums">
            {count}
          </span>
          <span className="text-[15px] font-semibold tracking-[0.04em] uppercase">
            {count === 1 ? '1 ITEM' : `${count} ITEMS`} · ₹{subtotal.toLocaleString('en-IN')}
          </span>
        </div>
        <span className="text-[15px] font-bold tracking-[0.06em] uppercase whitespace-nowrap">
          VIEW CART →
        </span>
      </a>
    </div>
  )
}
