import { createHmac, timingSafeEqual } from 'node:crypto'
import { MercadoPagoConfig, Payment } from 'mercadopago'
import { updateOrder } from '@/lib/orders'

// Mercado Pago avisa acá cada cambio de un pago. Nunca confiamos en el cuerpo del aviso:
// consultamos el pago a Mercado Pago con nuestra clave y recién ahí actualizamos el pedido.

function validSignature(req: Request, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET
  if (!secret) return true // opcional; igual verificamos el pago contra la API
  const sig = req.headers.get('x-signature') || ''
  const reqId = req.headers.get('x-request-id') || ''
  const parts = Object.fromEntries(sig.split(',').map((p) => p.trim().split('=') as [string, string]))
  if (!parts.ts || !parts.v1) return false
  const id = /^[a-z0-9]+$/i.test(dataId) ? dataId.toLowerCase() : dataId
  const manifest = `id:${id};request-id:${reqId};ts:${parts.ts};`
  const expected = createHmac('sha256', secret).update(manifest).digest('hex')
  return expected.length === parts.v1.length && timingSafeEqual(Buffer.from(expected), Buffer.from(parts.v1))
}

export async function POST(req: Request) {
  const token = process.env.MP_ACCESS_TOKEN
  if (!token) return new Response('sin configurar', { status: 503 })

  const url = new URL(req.url)
  let body: { type?: string; topic?: string; data?: { id?: string | number } } = {}
  try {
    body = await req.json()
  } catch {}
  const type = body.type || body.topic || url.searchParams.get('type') || url.searchParams.get('topic')
  const dataId = String(body.data?.id ?? url.searchParams.get('data.id') ?? url.searchParams.get('id') ?? '')

  if (type !== 'payment' || !dataId) return new Response('ok')
  if (!validSignature(req, dataId)) return new Response('firma inválida', { status: 401 })

  try {
    const pay = await new Payment(new MercadoPagoConfig({ accessToken: token })).get({ id: dataId })
    const orderId = pay.external_reference
    if (orderId) await updateOrder(orderId, { status: pay.status || 'pending', paymentId: String(pay.id) })
  } catch (e) {
    console.error('Webhook Mercado Pago', e)
    return new Response('error', { status: 500 }) // Mercado Pago reintenta
  }
  return new Response('ok')
}
