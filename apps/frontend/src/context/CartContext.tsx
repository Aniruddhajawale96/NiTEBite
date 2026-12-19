import React, { createContext, useCallback, useContext, useEffect, useReducer, useRef, useState } from 'react'
import { useAuth } from './AuthContext'
import { cartApi } from '../lib/api'
import { toSlug } from '../data/menu'
import type { CartResponse } from '../types/api'

export interface CartItemInput {
  id: string
  name: string
  price: number
  image: string | null
  badge: string | null
  menuItemId?: string
  specialInstructions?: string | null
}

export interface CartItem extends CartItemInput {
  qty: number
  cartItemId?: string
}

type CartAction =
  | { type: 'ADD'; item: CartItemInput }
  | { type: 'REMOVE'; id: string }
  | { type: 'INCREMENT'; id: string }
  | { type: 'DECREMENT'; id: string }
  | { type: 'CLEAR' }
  | { type: 'SET'; items: CartItem[] }

interface CartContextValue {
  items: CartItem[]
  add: (item: CartItemInput) => void
  remove: (id: string) => void
  inc: (id: string) => void
  dec: (id: string) => void
  clear: () => void
  count: number
  subtotal: number
  couponCode: string | null
  setCouponCode: (code: string | null) => void
}

const CartContext = createContext<CartContextValue | null>(null)

function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case 'ADD': {
      const existing = state.find((i) => i.id === action.item.id)
      if (existing) {
        return state.map((i) => (i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i))
      }
      return [...state, { ...action.item, qty: 1 }]
    }
    case 'REMOVE':
      return state.filter((i) => i.id !== action.id)
    case 'INCREMENT':
      return state.map((i) => (i.id === action.id ? { ...i, qty: i.qty + 1 } : i))
    case 'DECREMENT':
      return state
        .map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    case 'CLEAR':
      return []
    case 'SET':
      return action.items
    default:
      return state
  }
}

const LS_KEY = 'nitebite_cart'
const COUPON_KEY = 'nitebite_coupon'

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LS_KEY)
    return raw ? (JSON.parse(raw) as CartItem[]) : []
  } catch {
    return []
  }
}

function loadCoupon(): string | null {
  try {
    const raw = sessionStorage.getItem(COUPON_KEY)
    return raw && raw.trim() ? raw.trim().toUpperCase() : null
  } catch {
    return null
  }
}

function deriveBadge(item: { is_bestseller: boolean; is_spicy: boolean }): string | null {
  if (item.is_bestseller) return 'POPULAR'
  if (item.is_spicy) return 'HOT'
  return null
}

function fromServerCart(cart: CartResponse | null | undefined): CartItem[] {
  if (!cart || !Array.isArray(cart.items)) return []
  return cart.items.map((ci) => {
    const mi = ci.menu_item
    return {
      id: toSlug(mi.name),
      name: mi.name,
      price: Number(mi.price),
      image: mi.image_url ?? null,
      badge: deriveBadge(mi),
      menuItemId: mi.id,
      cartItemId: ci.id,
      specialInstructions: ci.special_instructions ?? null,
      qty: ci.quantity,
    }
  })
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const [items, dispatch] = useReducer(cartReducer, [], loadCart)
  const itemsRef = useRef(items)
  itemsRef.current = items

  const [couponCode, setCouponCodeState] = useState<string | null>(loadCoupon)

  const mutationQueue = useRef<Promise<unknown>>(Promise.resolve())
  const syncUserRef = useRef<string | null>(null)
  const prevUserIdRef = useRef<string | null>(null)
  const userIdRef = useRef<string | null>(userId)
  userIdRef.current = userId

  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(items))
    } catch {
      // ignore storage errors (private mode / quota)
    }
  }, [items])

  useEffect(() => {
    try {
      if (couponCode) sessionStorage.setItem(COUPON_KEY, couponCode)
      else sessionStorage.removeItem(COUPON_KEY)
    } catch {
      // ignore storage errors
    }
  }, [couponCode])

  const setCouponCode = useCallback((code: string | null) => {
    const next = code && code.trim() ? code.trim().toUpperCase() : null
    setCouponCodeState(next)
  }, [])

  // Serialize server mutations and reconcile local state with the response.
  const runMutation = useCallback(
    (op: () => Promise<CartResponse | null | undefined>) => {
      const forUserId = userIdRef.current
      mutationQueue.current = mutationQueue.current
        .catch(() => undefined)
        .then(async () => {
          try {
            const cart = await op()
            if (cart && userIdRef.current === forUserId) {
              dispatch({ type: 'SET', items: fromServerCart(cart) })
            }
          } catch {
            // On failure, resync with the server so local state stays accurate.
            try {
              const cart = await cartApi.get()
              if (userIdRef.current === forUserId) {
                dispatch({ type: 'SET', items: fromServerCart(cart) })
              }
            } catch {
              // ignore — keep optimistic local state
            }
          }
        })
    },
    []
  )

  // Reset the cart when the user logs out (do not leak server cart to guest view).
  useEffect(() => {
    const previous = prevUserIdRef.current
    prevUserIdRef.current = userId
    if (previous && !userId) {
      dispatch({ type: 'SET', items: [] })
    }
  }, [userId])

  // On login: merge guest items (those not yet synced to the server) then load server cart.
  useEffect(() => {
    if (!userId) {
      syncUserRef.current = null
      return
    }
    if (syncUserRef.current === userId) return
    syncUserRef.current = userId
    let cancelled = false

    const syncCart = async () => {
      const guestItems = itemsRef.current.filter(
        (i) => !i.cartItemId && i.menuItemId && i.qty > 0
      )
      for (const gi of guestItems) {
        try {
          await cartApi.add({
            menu_item_id: gi.menuItemId as string,
            quantity: gi.qty,
            special_instructions: gi.specialInstructions ?? null,
          })
        } catch {
          // e.g. item became unavailable — skip merging this line
        }
      }
      try {
        const cart = await cartApi.get()
        if (!cancelled && syncUserRef.current === userId) {
          dispatch({ type: 'SET', items: fromServerCart(cart) })
        }
      } catch {
        // keep local items if the server cart cannot be loaded
      }
    }

    void syncCart()
    return () => {
      cancelled = true
    }
  }, [userId])

  const add = (item: CartItemInput) => {
    dispatch({ type: 'ADD', item })
    if (!userId || !item.menuItemId) return
    void runMutation(() =>
      cartApi.add({
        menu_item_id: item.menuItemId as string,
        quantity: 1,
        special_instructions: item.specialInstructions ?? null,
      })
    )
  }

  const remove = (id: string) => {
    const current = itemsRef.current.find((i) => i.id === id)
    dispatch({ type: 'REMOVE', id })
    if (!userId || !current?.cartItemId) return
    const cartItemId = current.cartItemId
    void runMutation(() => cartApi.remove(cartItemId).then(() => cartApi.get()))
  }

  const inc = (id: string) => {
    const current = itemsRef.current.find((i) => i.id === id)
    dispatch({ type: 'INCREMENT', id })
    if (!userId || !current) return
    if (current.cartItemId) {
      const cartItemId = current.cartItemId
      const quantity = current.qty + 1
      void runMutation(() =>
        cartApi.update(cartItemId, {
          quantity,
          special_instructions: current.specialInstructions ?? null,
        })
      )
    } else if (current.menuItemId) {
      const menuItemId = current.menuItemId
      void runMutation(() =>
        cartApi.add({
          menu_item_id: menuItemId,
          quantity: 1,
          special_instructions: current.specialInstructions ?? null,
        })
      )
    }
  }

  const dec = (id: string) => {
    const current = itemsRef.current.find((i) => i.id === id)
    dispatch({ type: 'DECREMENT', id })
    if (!userId || !current) return
    if (current.qty <= 1) {
      if (current.cartItemId) {
        const cartItemId = current.cartItemId
        void runMutation(() => cartApi.remove(cartItemId).then(() => cartApi.get()))
      }
    } else if (current.cartItemId) {
      const cartItemId = current.cartItemId
      const quantity = current.qty - 1
      void runMutation(() =>
        cartApi.update(cartItemId, {
          quantity,
          special_instructions: current.specialInstructions ?? null,
        })
      )
    }
  }

  const clear = () => {
    dispatch({ type: 'CLEAR' })
    if (!userId) return
    void runMutation(() => cartApi.clear().then(() => cartApi.get()))
  }

  const count = items.reduce((s, i) => s + i.qty, 0)
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)

  return (
    <CartContext.Provider
      value={{ items, add, remove, inc, dec, clear, count, subtotal, couponCode, setCouponCode }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
