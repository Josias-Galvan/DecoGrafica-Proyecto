import { requireRedis } from './redis'

// Conexión con la API de Mercado Libre (solo la usa el panel /admin para importar).
export const ML_API = 'https://api.mercadolibre.com'
export const ML_AUTH = 'https://auth.mercadolibre.com.ar/authorization'

type MlToken = { access_token: string; refresh_token?: string; user_id: number; expires_at: number }

export async function exchangeCode(code: string, redirectUri: string) {
  return tokenRequest({ grant_type: 'authorization_code', code, redirect_uri: redirectUri })
}

async function tokenRequest(params: Record<string, string>) {
  const res = await fetch(`${ML_API}/oauth/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
    body: new URLSearchParams({
      client_id: process.env.ML_CLIENT_ID || '',
      client_secret: process.env.ML_CLIENT_SECRET || '',
      ...params,
    }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(`Mercado Libre rechazó la conexión: ${data.message || res.status}`)
  const tok: MlToken = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    user_id: data.user_id,
    expires_at: Date.now() + (data.expires_in - 120) * 1000,
  }
  await requireRedis().set('ml:token', tok, { ex: 60 * 60 * 24 * 180 })
  return tok
}

export async function getMlToken(): Promise<MlToken | null> {
  const tok = await requireRedis().get<MlToken>('ml:token')
  if (!tok) return null
  if (Date.now() < tok.expires_at) return tok
  if (!tok.refresh_token) return null
  return tokenRequest({ grant_type: 'refresh_token', refresh_token: tok.refresh_token })
}

export async function ml<T = any>(path: string, token: string): Promise<T> {
  const res = await fetch(`${ML_API}${path}`, { headers: { authorization: `Bearer ${token}` }, cache: 'no-store' })
  if (!res.ok) throw new Error(`Mercado Libre ${path}: ${res.status}`)
  return res.json()
}
