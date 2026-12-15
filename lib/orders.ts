import { requireRedis } from './redis'
import type { Order } from './types'

const key = (id: string) => `order:${id}`

export async function saveOrder(o: Order) {
  const r = requireRedis()
  await r.set(key(o.id), o)
  await r.zadd('orders', { score: Date.parse(o.createdAt), member: o.id })
}

export async function getOrder(id: string) {
  return requireRedis().get<Order>(key(id))
}

export async function updateOrder(id: string, patch: Partial<Order>) {
  const o = await getOrder(id)
  if (!o) return null
  const next = { ...o, ...patch }
  await requireRedis().set(key(id), next)
  return next
}

export async function listOrders(limit = 100) {
  const r = requireRedis()
  const ids = await r.zrange<string[]>('orders', 0, limit - 1, { rev: true })
  if (!ids.length) return []
  const rows = await r.mget<(Order | null)[]>(...ids.map(key))
  return rows.filter((x): x is Order => !!x)
}
