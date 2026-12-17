import type {
  AddressCreate,
  AddressResponse,
  ApplyCouponResponse,
  CartItemAdd,
  CartItemUpdate,
  CartResponse,
  CategoryWithItemsResponse,
  DevOtpResponse,
  MenuConfig,
  OTPSentResponse,
  OrderListResponse,
  OrderResponse,
  ProfileResponse,
  TokenResponse,
} from '../types/api'

const ACCESS_KEY = 'nitebite_customer_access_token'
const REFRESH_KEY = 'nitebite_customer_refresh_token'

let refreshPromise: Promise<string> | null = null
const unauthorizedListeners = new Set<() => void>()

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

export function setTokens(tokens: Partial<TokenResponse>): void {
  if (tokens.access_token) localStorage.setItem(ACCESS_KEY, tokens.access_token)
  if (tokens.refresh_token) localStorage.setItem(REFRESH_KEY, tokens.refresh_token)
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

export function onUnauthorized(listener: () => void): () => void {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

function notifyUnauthorized(): void {
  clearTokens()
  for (const fn of unauthorizedListeners) {
    try {
      fn()
    } catch {
      // ignore listener errors
    }
  }
}

interface ValidationDetailItem {
  msg?: string
}

function extractErrorMessage(data: unknown, status: number): string {
  if (!data) return `Request failed (${status})`
  if (typeof data === 'string') return data
  if (typeof data === 'object' && data !== null) {
    const obj = data as { detail?: unknown; message?: unknown }
    if (Array.isArray(obj.detail)) {
      return obj.detail
        .map((d) => {
          const item = d as ValidationDetailItem
          return item?.msg || JSON.stringify(d)
        })
        .join(', ')
    }
    if (typeof obj.detail === 'string') return obj.detail
    if (typeof obj.message === 'string') return obj.message
  }
  return `Request failed (${status})`
}

export class ApiError extends Error {
  status: number
  data: unknown

  constructor(message: string, status: number, data: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.data = data
  }
}

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise
  const rt = getRefreshToken()
  if (!rt) throw new Error('No refresh token')

  refreshPromise = (async () => {
    const res = await fetch('/api/v1/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: rt }),
    })
    if (!res.ok) {
      throw new Error('Session expired')
    }
    const tokens = (await res.json()) as TokenResponse
    setTokens(tokens)
    return tokens.access_token
  })()

  try {
    return await refreshPromise
  } finally {
    refreshPromise = null
  }
}

export interface ApiFetchOptions extends Omit<RequestInit, 'body'> {
  body?: BodyInit | object | null
}

export async function apiFetch<T = unknown>(
  path: string,
  options: ApiFetchOptions = {},
  _retry = false
): Promise<T> {
  const { headers: customHeaders, body, ...rest } = options
  const headers = new Headers(customHeaders)

  const token = getAccessToken()
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData
  if (!isFormData && body !== undefined && body !== null && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const serializedBody: BodyInit | undefined =
    body === undefined || body === null
      ? undefined
      : isFormData || typeof body === 'string' || body instanceof Blob || body instanceof ArrayBuffer
        ? (body as BodyInit)
        : JSON.stringify(body)

  const res = await fetch(path, {
    ...rest,
    headers,
    body: serializedBody,
  })

  if (
    res.status === 401 &&
    !_retry &&
    !path.startsWith('/api/v1/auth/refresh') &&
    !path.startsWith('/api/v1/auth/verify-otp')
  ) {
    try {
      await refreshAccessToken()
      return apiFetch<T>(path, options, true)
    } catch {
      notifyUnauthorized()
      throw new Error('Session expired. Please sign in again.')
    }
  }

  if (res.status === 204) return null as T

  const text = await res.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    throw new ApiError(extractErrorMessage(data, res.status), res.status, data)
  }

  return data as T
}

export const authApi = {
  sendOtp: (phone: string) =>
    apiFetch<OTPSentResponse>('/api/v1/auth/send-otp', { method: 'POST', body: { phone } }),
  devPeekOtp: (phone: string) =>
    apiFetch<DevOtpResponse>(`/api/v1/dev/otp/${encodeURIComponent(phone)}`),
  verifyOtp: (phone: string, otp: string) =>
    apiFetch<TokenResponse>('/api/v1/auth/verify-otp', { method: 'POST', body: { phone, otp } }),
  me: () => apiFetch<ProfileResponse>('/api/v1/profile/'),
}

export const qrApi = {
  validate: (token: string) => apiFetch<TokenResponse>(`/api/v1/qr/validate/${encodeURIComponent(token)}`),
}

export const menuApi = {
  getFullMenu: () => apiFetch<CategoryWithItemsResponse[]>('/api/v1/menu/'),
  getConfig: () => apiFetch<MenuConfig>('/api/v1/menu/config'),
}

export const cartApi = {
  get: () => apiFetch<CartResponse>('/api/v1/cart/'),
  add: (payload: CartItemAdd) =>
    apiFetch<CartResponse>('/api/v1/cart/', { method: 'POST', body: payload }),
  update: (itemId: string, payload: CartItemUpdate) =>
    apiFetch<CartResponse>(`/api/v1/cart/${itemId}`, { method: 'PUT', body: payload }),
  remove: (itemId: string) => apiFetch<null>(`/api/v1/cart/${itemId}`, { method: 'DELETE' }),
  clear: () => apiFetch<null>('/api/v1/cart/', { method: 'DELETE' }),
}

export const profileApi = {
  getProfile: () => apiFetch<ProfileResponse>('/api/v1/profile/'),
  updateProfile: (body: { name?: string | null }) =>
    apiFetch<ProfileResponse>('/api/v1/profile/', { method: 'PUT', body: body }),
  listAddresses: () => apiFetch<AddressResponse[]>('/api/v1/profile/addresses'),
  createAddress: (payload: AddressCreate) =>
    apiFetch<AddressResponse>('/api/v1/profile/addresses', { method: 'POST', body: payload }),
  updateAddress: (addressId: string, payload: Partial<AddressCreate>) =>
    apiFetch<AddressResponse>(`/api/v1/profile/addresses/${addressId}`, { method: 'PUT', body: payload }),
  deleteAddress: (addressId: string) =>
    apiFetch<null>(`/api/v1/profile/addresses/${addressId}`, { method: 'DELETE' }),
}

export const ordersApi = {
  place: (body: {
    delivery_address_id: string
    coupon_code?: string | null
    special_instructions?: string | null
  }) => apiFetch<OrderResponse>('/api/v1/orders/', { method: 'POST', body: body }),
  list: () => apiFetch<OrderListResponse[]>('/api/v1/orders/'),
  detail: (orderId: string) => apiFetch<OrderResponse>(`/api/v1/orders/${orderId}`),
  cancel: (orderId: string) =>
    apiFetch<OrderResponse>(`/api/v1/orders/${orderId}/cancel`, { method: 'POST' }),
  validateCoupon: (code: string, orderAmount: number) =>
    apiFetch<ApplyCouponResponse>('/api/v1/orders/validate-coupon', {
      method: 'POST',
      body: { code, order_amount: orderAmount },
    }),
  rate: (orderId: string, rating: number, comment?: string | null) =>
    apiFetch<OrderResponse>(`/api/v1/orders/${orderId}/rating`, {
      method: 'POST',
      body: { rating, comment },
    }),
}

export function getOrderWsUrl(orderId: string): string | null {
  const token = getAccessToken()
  if (!token) return null
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws/orders/${orderId}?token=${encodeURIComponent(token)}`
}

export function formatINR(value: number | string | null | undefined): string {
  const num = Number(value || 0)
  return `₹${num.toLocaleString('en-IN', {
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  } as Intl.DateTimeFormatOptions)
}
