import type {
  AdminOrderListResponse,
  AdminOrderResponse,
  AnalyticsSummary,
  CategoryResponse,
  CategoryWithItemsResponse,
  CouponResponse,
  DevOtpResponse,
  DiscountType,
  MenuItemResponse,
  OrderListResponse,
  OrderStatus,
  OTPSentResponse,
  PaymentStatus,
  PopularItem,
  ProfileResponse,
  RevenuePoint,
  TokenResponse,
  UploadedImage,
  UserRole,
} from '../types/api'

const ACCESS_KEY = 'nitebite_admin_access_token'
const REFRESH_KEY = 'nitebite_admin_refresh_token'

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
  me: () => apiFetch<ProfileResponse>('/api/v1/auth/me'),
}

export const ordersApi = {
  list: ({ status, search }: { status?: string; search?: string } = {}) => {
    const params = new URLSearchParams()
    if (status && status !== 'all') params.set('status', status)
    if (search && search.trim()) params.set('search', search.trim())
    const qs = params.toString()
    return apiFetch<AdminOrderListResponse[]>(`/api/v1/admin/orders/${qs ? `?${qs}` : ''}`)
  },
  detail: (orderId: string) => apiFetch<AdminOrderResponse>(`/api/v1/admin/orders/${orderId}`),
  updateStatus: (
    orderId: string,
    payload: {
      status: OrderStatus
      estimated_delivery_time?: number | null
      payment_status?: PaymentStatus | null
    }
  ) => apiFetch<AdminOrderResponse>(`/api/v1/admin/orders/${orderId}/status`, { method: 'PATCH', body: payload }),
  assignAgent: (orderId: string, agentId: string) =>
    apiFetch<AdminOrderResponse>(`/api/v1/admin/orders/${orderId}/assign-agent`, {
      method: 'PATCH',
      body: { agent_id: agentId },
    }),
}

export interface CategoryPayload {
  name: string
  description?: string | null
  image_url?: string | null
  is_active?: boolean
  sort_order?: number
}

export interface MenuItemPayload {
  category_id: string
  name: string
  description?: string | null
  price: number
  image_url?: string | null
  is_available?: boolean
  is_bestseller?: boolean
  is_spicy?: boolean
  is_veg?: boolean
  sort_order?: number
}

export const menuApi = {
  getAdminMenu: () => apiFetch<CategoryWithItemsResponse[]>('/api/v1/admin/menu/'),
  createCategory: (payload: CategoryPayload) =>
    apiFetch<CategoryResponse>('/api/v1/admin/menu/categories', { method: 'POST', body: payload }),
  updateCategory: (id: string, payload: Partial<CategoryPayload>) =>
    apiFetch<CategoryResponse>(`/api/v1/admin/menu/categories/${id}`, { method: 'PUT', body: payload }),
  deleteCategory: (id: string) =>
    apiFetch<null>(`/api/v1/admin/menu/categories/${id}`, { method: 'DELETE' }),
  createItem: (payload: MenuItemPayload) =>
    apiFetch<MenuItemResponse>('/api/v1/admin/menu/items', { method: 'POST', body: payload }),
  updateItem: (id: string, payload: Partial<MenuItemPayload>) =>
    apiFetch<MenuItemResponse>(`/api/v1/admin/menu/items/${id}`, { method: 'PUT', body: payload }),
  toggleItem: (id: string) =>
    apiFetch<MenuItemResponse>(`/api/v1/admin/menu/items/${id}/toggle`, { method: 'PATCH' }),
  deleteItem: (id: string) =>
    apiFetch<null>(`/api/v1/admin/menu/items/${id}`, { method: 'DELETE' }),
}

export const imagesApi = {
  list: () => apiFetch<UploadedImage[]>('/api/v1/admin/menu/images'),
  upload: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiFetch<UploadedImage>('/api/v1/admin/menu/upload-image', { method: 'POST', body: fd })
  },
  remove: (filename: string) =>
    apiFetch<null>(`/api/v1/admin/menu/images/${encodeURIComponent(filename)}`, { method: 'DELETE' }),
}

export interface CouponCreatePayload {
  code: string
  description?: string | null
  discount_type: DiscountType
  discount_value: number
  min_order_amount: number
  max_discount_amount: number | null
  usage_limit: number | null
  per_user_limit: number
  valid_from: string
  valid_until: string
}

export interface CouponUpdatePayload {
  description?: string | null
  discount_value?: number
  min_order_amount?: number
  max_discount_amount?: number | null
  usage_limit?: number | null
  per_user_limit?: number
  is_active?: boolean
  valid_from?: string
  valid_until?: string
}

export const couponsApi = {
  list: () => apiFetch<CouponResponse[]>('/api/v1/admin/menu/coupons'),
  create: (payload: CouponCreatePayload) =>
    apiFetch<CouponResponse>('/api/v1/admin/menu/coupons', { method: 'POST', body: payload }),
  update: (id: string, payload: CouponUpdatePayload) =>
    apiFetch<CouponResponse>(`/api/v1/admin/menu/coupons/${id}`, { method: 'PUT', body: payload }),
  remove: (id: string) =>
    apiFetch<null>(`/api/v1/admin/menu/coupons/${id}`, { method: 'DELETE' }),
}

export const customersApi = {
  list: (search?: string) => {
    const qs = search && search.trim() ? `?search=${encodeURIComponent(search.trim())}` : ''
    return apiFetch<ProfileResponse[]>(`/api/v1/admin/customers/${qs}`)
  },
  detail: (id: string) => apiFetch<ProfileResponse>(`/api/v1/admin/customers/${id}`),
  orders: (id: string) => apiFetch<OrderListResponse[]>(`/api/v1/admin/customers/${id}/orders`),
  toggleActive: (id: string) =>
    apiFetch<ProfileResponse>(`/api/v1/admin/customers/${id}/toggle-active`, { method: 'PATCH' }),
}

export const staffApi = {
  list: () => apiFetch<ProfileResponse[]>('/api/v1/admin/staff/'),
  create: (payload: { phone: string; name: string; role: UserRole }) =>
    apiFetch<ProfileResponse>('/api/v1/admin/staff/', { method: 'POST', body: payload }),
  updateRole: (id: string, role: UserRole) =>
    apiFetch<ProfileResponse>(`/api/v1/admin/staff/${id}/role`, { method: 'PATCH', body: { role } }),
  toggleActive: (id: string) =>
    apiFetch<ProfileResponse>(`/api/v1/admin/staff/${id}/toggle-active`, { method: 'PATCH' }),
  remove: (id: string) => apiFetch<null>(`/api/v1/admin/staff/${id}`, { method: 'DELETE' }),
}

export const analyticsApi = {
  summary: () => apiFetch<AnalyticsSummary>('/api/v1/admin/analytics/summary'),
  revenue: (fromDate?: string, toDate?: string) => {
    const params = new URLSearchParams()
    if (fromDate) params.set('from_date', fromDate)
    if (toDate) params.set('to_date', toDate)
    const qs = params.toString()
    return apiFetch<RevenuePoint[]>(`/api/v1/admin/analytics/revenue${qs ? `?${qs}` : ''}`)
  },
  popularItems: (limit = 10) =>
    apiFetch<PopularItem[]>(`/api/v1/admin/analytics/popular-items?limit=${limit}`),
}

export function getAdminOrdersWsUrl(): string | null {
  const token = getAccessToken()
  if (!token) return null
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
  return `${proto}//${window.location.host}/ws/admin/orders?token=${encodeURIComponent(token)}`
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
  })
}

export function formatBytes(bytes: number | null | undefined): string {
  const n = Number(bytes || 0)
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(2)} MB`
}
