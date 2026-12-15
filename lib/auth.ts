import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

export const ADMIN_COOKIE = 'dg_admin'

function token() {
  const pass = process.env.ADMIN_PASSWORD
  if (!pass) return null
  return createHmac('sha256', pass).update('decografica-admin-v1').digest('hex')
}

export function checkPassword(input: string) {
  const pass = process.env.ADMIN_PASSWORD
  if (!pass) return false
  const a = Buffer.from(input)
  const b = Buffer.from(pass)
  return a.length === b.length && timingSafeEqual(a, b)
}

export function sessionValue() {
  return token()
}

export async function isAdmin() {
  const t = token()
  if (!t) return false
  const c = (await cookies()).get(ADMIN_COOKIE)?.value
  if (!c || c.length !== t.length) return false
  return timingSafeEqual(Buffer.from(c), Buffer.from(t))
}
