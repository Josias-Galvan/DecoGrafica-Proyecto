import { Redis } from '@upstash/redis'

let client: Redis | null | undefined

// Devuelve null si Upstash todavía no está conectado (por ejemplo en el primer deploy).
export function getRedis(): Redis | null {
  if (client !== undefined) return client
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  client = url && token ? new Redis({ url, token }) : null
  return client
}

export function requireRedis(): Redis {
  const r = getRedis()
  if (!r) throw new Error('Falta conectar Upstash Redis en Vercel (Storage → Upstash).')
  return r
}
