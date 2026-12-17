export type UserRole = 'customer' | 'admin' | 'kitchen_staff' | 'delivery_agent'

export type OrderStatus = 'placed' | 'confirmed' | 'preparing' | 'out_for_delivery' | 'delivered' | 'cancelled'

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

export interface MenuConfig {
  delivery_fee: number
  currency: string
}

export interface CartItemResponse {
  id: string
  menu_item: MenuItemResponse
  quantity: number
  special_instructions: string | null
  item_total: number
  created_at: string
}

export interface CartResponse {
  items: CartItemResponse[]
  subtotal: number
  item_count: number
}

export interface CartItemAdd {
  menu_item_id: string
  quantity?: number
  special_instructions?: string | null
}

export interface CartItemUpdate {
  quantity: number
  special_instructions?: string | null
}

export interface AddressResponse {
  id: string
  label: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  pincode: string
  landmark: string | null
  is_default: boolean
  created_at: string
}

export interface AddressCreate {
  label: string
  address_line1: string
  address_line2?: string | null
  city: string
  state: string
  pincode: string
  landmark?: string | null
  is_default?: boolean
}

export interface CouponResponse {
  id: string
  code: string
  description: string | null
  discount_type: DiscountType
  discount_value: number
  min_order_amount: number
  max_discount_amount: number | null
  used_count: number
  per_user_limit: number
  is_active: boolean
  valid_from: string
  valid_until: string
}

export interface ApplyCouponRequest {
  code: string
  order_amount: number
}

export interface ApplyCouponResponse {
  code: string
  discount_amount: number
  final_amount: number
  message: string
}

export interface OrderItemResponse {
  id: string
  menu_item: MenuItemResponse
  quantity: number
  unit_price: number
  total_price: number
  special_instructions: string | null
}

export interface OrderResponse {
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
}

export interface OrderListResponse {
  id: string
  order_number: string
  status: OrderStatus
  total_amount: number
  placed_at: string
}

export interface OrderWsEvent {
  event: 'order_status_update' | string
  order_id?: string
  order_number?: string
  total_amount?: number
  status?: OrderStatus
}
