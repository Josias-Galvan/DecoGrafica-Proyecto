import { randomBytes } from 'node:crypto'
import { isAdmin } from '@/lib/auth'
import { siteUrl } from '@/lib/config'
import { ML_AUTH } from '@/lib/ml'

export async function GET() {
  if (!(await isAdmin())) return new Response('No autorizado', { status: 401 })
  if (!process.env.ML_CLIENT_ID) return new Response('Falta ML_CLIENT_ID en las variables de entorno.', { status: 503 })
  const state = randomBytes(16).toString('hex')
  const u = new URL(ML_AUTH)
  u.searchParams.set('response_type', 'code')
  u.searchParams.set('client_id', process.env.ML_CLIENT_ID)
  u.searchParams.set('redirect_uri', `${siteUrl()}/api/admin/ml/callback`)
  u.searchParams.set('state', state)
  const res = Response.redirect(u.toString(), 302)
  res.headers.append('set-cookie', `ml_state=${state}; Path=/; Max-Age=600; HttpOnly; Secure; SameSite=Lax`)
  return res
}
