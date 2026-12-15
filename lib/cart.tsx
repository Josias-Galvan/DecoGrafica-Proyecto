'use client'

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

// Lo que se guarda en el navegador. El precio es solo para mostrar:
// el servidor vuelve a calcularlo desde el catálogo al pagar.
export type CartItem = {
  productId: string
  variantId?: string
  qty: number
  title: string
  variantLabel?: string
  price: number
  image?: string
  slug: string
}

type Ctx = {
  items: CartItem[]
  count: number
  subtotal: number
  add: (it: Omit<CartItem, 'qty'>, qty?: number) => void
  setQty: (i: number, qty: number) => void
  remove: (i: number) => void
  clear: () => void
}

const CartCtx = createContext<Ctx | null>(null)
const KEY = 'dg-cart-v1'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw) setItems(JSON.parse(raw))
    } catch {}
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {}
  }, [items, ready])

  const add: Ctx['add'] = (it, qty = 1) =>
    setItems((prev) => {
      const i = prev.findIndex((x) => x.productId === it.productId && x.variantId === it.variantId)
      if (i >= 0) return prev.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x))
      return [...prev, { ...it, qty }]
    })
  const setQty = (i: number, qty: number) =>
    setItems((prev) => (qty < 1 ? prev.filter((_, j) => j !== i) : prev.map((x, j) => (j === i ? { ...x, qty } : x))))
  const remove = (i: number) => setItems((prev) => prev.filter((_, j) => j !== i))
  const clear = () => setItems([])

  const count = items.reduce((s, x) => s + x.qty, 0)
  const subtotal = items.reduce((s, x) => s + x.price * x.qty, 0)

  return <CartCtx.Provider value={{ items, count, subtotal, add, setQty, remove, clear }}>{children}</CartCtx.Provider>
}

export function useCart() {
  const c = useContext(CartCtx)
  if (!c) throw new Error('useCart fuera de CartProvider')
  return c
}
