export type Variant = {
  id: string
  label: string // ej. "Diseño: Verdulería"
  price: number
  stock: number
  images: string[]
}

export type Product = {
  id: string // id de Mercado Libre (MLA...) o propio
  slug: string
  title: string
  price: number
  originalPrice?: number | null
  category: string
  images: string[]
  description: string
  variants: Variant[]
  stock: number
  mlUrl?: string
}

export type CartLine = {
  productId: string
  variantId?: string
  qty: number
}

export type ShippingMethod = 'zona' | 'retiro' | 'coordinar'

export type Buyer = {
  name: string
  email: string
  phone: string
  address?: string
  city?: string
  zip?: string
  notes?: string
}

export type OrderItem = {
  productId: string
  variantId?: string
  title: string
  qty: number
  unitPrice: number
}

export type Order = {
  id: string
  createdAt: string
  items: OrderItem[]
  subtotal: number
  shipping: { method: ShippingMethod; zoneId?: string; label: string; cost: number }
  total: number
  buyer: Buyer
  status: 'pendiente' | 'approved' | 'pending' | 'in_process' | 'rejected' | 'cancelled' | 'refunded' | 'charged_back' | string
  paymentId?: string
  preferenceId?: string
}
