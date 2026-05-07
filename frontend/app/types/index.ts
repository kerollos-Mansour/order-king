// ─── API Response Types ──────────────────────────────────────────────────────

export interface Restaurant {
  id: string
  name: string
  description: string | null
  address: string
  imageUrl: string | null
  cuisineType: string | null
  rating: string | null
  isOpen: boolean
  createdAt: string
  updatedAt: string
  menuItems?: MenuItem[]
}

export interface MenuItem {
  id: string
  restaurantId: string
  restaurant?: { id: string; name: string }
  name: string
  description: string | null
  price: string // Prisma Decimal comes as string over JSON
  imageUrl: string | null
  category: string
  isAvailable: boolean
  createdAt: string
  updatedAt: string
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PREPARING'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'

export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED'
export type PaymentMethod = 'CASH_ON_DELIVERY' | 'CREDIT_CARD'

export interface OrderItem {
  id: string
  orderId: string
  menuItemId: string
  menuItem: MenuItem
  quantity: number
  priceAtPurchase: string
}

export interface Order {
  id: string
  userId: string
  restaurantId: string
  restaurant: Restaurant
  totalAmount: string
  status: OrderStatus
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  deliveryAddress: string
  contactNumber: string
  notes: string | null
  createdAt: string
  updatedAt: string
  items: OrderItem[]
}

// ─── Cart Types ───────────────────────────────────────────────────────────────

export interface CartItem {
  menuItem: MenuItem
  quantity: number
}

// ─── API Request Types ────────────────────────────────────────────────────────

export interface PlaceOrderPayload {
  restaurantId: string
  items: { menuItemId: string; quantity: number }[]
  deliveryAddress: string
  contactNumber: string
  notes?: string
  paymentMethod?: PaymentMethod
}
