import { cookies } from 'next/headers'
import { isAdmin } from '@/lib/auth'
import { siteUrl } from '@/lib/config'
import { exchangeCode } from '@/lib/ml'

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response('No autorizado', { status: 401 })
  const url = new URL(req.url)
  const code = url.searchParams.get('code')
  const state = url.searchParams.get('state')
  const saved = (await cookies()).get('ml_state')?.value
  const back = new URL('/admin', siteUrl())
  if (!code || !state || state !== saved) {
    back.searchParams.set('ml', 'error')
    return Response.redirect(back, 303)
  }
  try {
    await exchangeCode(code, `${siteUrl()}/api/admin/ml/callback`)
    back.searchParams.set('ml', 'ok')
  } catch (e) {
    console.error(e)
    back.searchParams.set('ml', 'error')
  }
  return Response.redirect(back, 303)
}
