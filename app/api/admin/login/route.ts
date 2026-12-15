import { ADMIN_COOKIE, checkPassword, sessionValue } from '@/lib/auth'

export async function POST(req: Request) {
  const form = await req.formData()
  const url = new URL('/admin', req.url)
  if (form.get('logout')) {
    const res = Response.redirect(url, 303)
    res.headers.append('set-cookie', `${ADMIN_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`)
    return res
  }
  if (!checkPassword(String(form.get('password') || ''))) {
    url.searchParams.set('error', '1')
    return Response.redirect(url, 303)
  }
  const res = Response.redirect(url, 303)
  res.headers.append('set-cookie', `${ADMIN_COOKIE}=${sessionValue()}; Path=/; Max-Age=${60 * 60 * 24 * 14}; HttpOnly; Secure; SameSite=Lax`)
  return res
}
