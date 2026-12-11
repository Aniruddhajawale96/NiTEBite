export type UserRole = 'customer' | 'admin' | 'kitchen_staff' | 'delivery_agent'

export type OrderStatus =
  | 'placed'
  | 'confirmed'
  | 'preparing'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

export type PaymentStatus = 'pending' | 'paid' | 'failed' | 'refunded'

export type DiscountType = 'percentage' | 'flat'

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface OTPSentResponse {
  message: string
  phone: string
}

export interface DevOtpResponse {
  phone: string
  otp: string
  warning: string
}

export interface ProfileResponse {
  id: string
  phone: string
  name: string | null
  role: UserRole
  is_active: boolean
  created_at: string
}

export interface MenuItemResponse {
  id: string
  category_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_available: boolean
  is_bestseller: boolean
  is_spicy: boolean
  is_veg: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface CategoryResponse {
  id: string
  name: string
  description: string | null
  image_url: string | null
  is_active: boolean
  sort_order: number
  created_at: string
}

export interface CategoryWithItemsResponse extends CategoryResponse {
  items: MenuItemResponse[]
}

export interface UploadedImage {
  filename: string
  url: string
  size: number
  created_at?: string
}

export interface AdminOrderUser {
  id: string
  phone: string
  name: string | null
}

export interface AdminOrderAddress {
  id: string
  label: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  pincode: string
  landmark: string | null
}

export interface AdminOrderCoupon {
  id: string
  code: string
  discount_type: string
  discount_value: number
}

export interface AdminOrderRating {
  id: string
  rating: number
  comment: string | null
  created_at: string
}

export interface OrderItemResponse {
  id: string
  menu_item: MenuItemResponse
  quantity: number
  unit_price: number
  total_price: number
  special_instructions: string | null
}

export interface AdminOrderListResponse {
  id: string
  order_number: string
  status: OrderStatus
  payment_status: PaymentStatus
  subtotal: number
  discount_amount: number
  delivery_fee: number
  total_amount: number
  estimated_delivery_time: number | null
  special_instructions: string | null
  assigned_agent_id: string | null
  placed_at: string
  updated_at: string
  user: AdminOrderUser | null
  delivery_agent: AdminOrderUser | null
  delivery_address: AdminOrderAddress | null
  items: OrderItemResponse[]
}

export interface AdminOrderResponse {
  id: string
  order_number: string
  status: OrderStatus
  payment_status: PaymentStatus
  subtotal: number
  discount_amount: number
  delivery_fee: number
  total_amount: number
  special_instructions: string | null
  estimated_delivery_time: number | null
  items: OrderItemResponse[]
  placed_at: string
  updated_at: string
  assigned_agent_id: string | null
  confirmed_at: string | null
  delivered_at: string | null
  user: AdminOrderUser | null
  delivery_agent: AdminOrderUser | null
  delivery_address: AdminOrderAddress | null
  coupon: AdminOrderCoupon | null
  rating: AdminOrderRating | null
}

export interface OrderListResponse {
  id: string
  order_number: string
  status: OrderStatus
  total_amount: number
  placed_at: string
}

export interface CouponResponse {
  id: string
  code: string
  description: string | null
  discount_type: DiscountType
  discount_value: number
  min_order_amount: number
  max_discount_amount: number | null
  usage_limit: number | null
  used_count: number
  per_user_limit: number
  is_active: boolean
  valid_from: string
  valid_until: string
}

export interface AnalyticsSummary {
  orders_today: number
  revenue_today: number
  active_orders: number
  total_customers: number
}

export interface RevenuePoint {
  date: string
  order_count: number
  revenue: number
}

export interface PopularItem {
  id: string
  name: string
  total_ordered: number
}

export interface AdminWsEvent {
  event: 'new_order' | 'order_cancelled' | 'order_updated' | string
  order_id?: string
  order_number?: string
  total_amount?: number
  status?: OrderStatus
  assigned_agent_id?: string
}
