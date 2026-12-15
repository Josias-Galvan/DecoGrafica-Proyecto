import { randomUUID } from 'node:crypto'
import { MercadoPagoConfig, Preference } from 'mercadopago'
import { getCatalog } from '@/lib/catalog'
import { SHOP, siteUrl } from '@/lib/config'
import { saveOrder } from '@/lib/orders'
import { quoteShipping } from '@/lib/shipping'
import type { Buyer, CartLine, Order, OrderItem, ShippingMethod } from '@/lib/types'

type Body = { lines: CartLine[]; shipping: { method: ShippingMethod; zoneId?: string }; buyer: Buyer }

const bad = (msg: string, status = 400) => Response.json({ error: msg }, { status })
const clean = (s: unknown, max = 200) => (typeof s === 'string' ? s.trim().slice(0, max) : '')

export async function POST(req: Request) {
  const token = process.env.MP_ACCESS_TOKEN
  if (!token) return bad('La tienda todavía no tiene configurado Mercado Pago.', 503)

  let body: Body
  try {
    body = await req.json()
  } catch {
    return bad('Pedido inválido.')
  }

  const buyer: Buyer = {
    name: clean(body.buyer?.name, 80),
    email: clean(body.buyer?.email, 120),
    phone: clean(body.buyer?.phone, 40),
    address: clean(body.buyer?.address, 160),
    city: clean(body.buyer?.city, 80),
    zip: clean(body.buyer?.zip, 12),
    notes: clean(body.buyer?.notes, 500),
  }
  if (!buyer.name || !/^\S+@\S+\.\S+$/.test(buyer.email) || buyer.phone.length < 6) return bad('Completá nombre, email y teléfono.')
  if (!Array.isArray(body.lines) || !body.lines.length || body.lines.length > 50) return bad('El carrito está vacío.')

  // Los precios salen siempre del catálogo del servidor, nunca del navegador.
  const catalog = await getCatalog()
  const items: OrderItem[] = []
  for (const l of body.lines) {
    const p = catalog.find((x) => x.id === l.productId)
    const qty = Math.floor(Number(l.qty))
    if (!p || !(qty >= 1 && qty <= 99)) return bad('Hay un producto del carrito que ya no está disponible. Actualizá el carrito.')
    const v = l.variantId ? p.variants.find((x) => x.id === l.variantId) : undefined
    if (l.variantId && !v) return bad(`La opción elegida de "${p.title}" ya no está disponible.`)
    if (!l.variantId && p.variants.length) return bad(`Elegí una opción para "${p.title}".`)
    items.push({ productId: p.id, variantId: v?.id, title: v ? `${p.title} — ${v.label}` : p.title, qty, unitPrice: v?.price ?? p.price })
  }
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0)

  const ship = quoteShipping(body.shipping ?? { method: 'zona' }, subtotal)
  if (!ship) return bad('Elegí una forma de envío.')
  if (ship.method === 'zona' && (!buyer.address || !buyer.city)) return bad('Completá la dirección de envío.')

  const order: Order = {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    items,
    subtotal,
    shipping: ship,
    total: subtotal + ship.cost,
    buyer,
    status: 'pendiente',
  }

  try {
    return await createPayment(order, token)
  } catch (e) {
    console.error('Checkout', e)
    return bad('No pudimos conectar con Mercado Pago. Probá de nuevo en un momento.', 502)
  }
}

async function createPayment(order: Order, token: string) {
  const { items, buyer, shipping: ship } = order
  const base = siteUrl()
  const mp = new MercadoPagoConfig({ accessToken: token })
  const pref = await new Preference(mp).create({
    body: {
      items: [
        ...items.map((i) => ({
          id: i.variantId || i.productId,
          title: i.title.slice(0, 250),
          quantity: i.qty,
          unit_price: i.unitPrice,
          currency_id: 'ARS',
        })),
        ...(ship.cost > 0 ? [{ id: 'envio', title: ship.label, quantity: 1, unit_price: ship.cost, currency_id: 'ARS' }] : []),
      ],
      payer: { name: buyer.name, email: buyer.email },
      external_reference: order.id,
      notification_url: `${base}/api/webhooks/mercadopago`,
      back_urls: {
        success: `${base}/pedido?id=${order.id}`,
        pending: `${base}/pedido?id=${order.id}`,
        failure: `${base}/pedido?id=${order.id}`,
      },
      auto_return: 'approved',
      statement_descriptor: SHOP.name.replace(/[^A-Za-z ]/g, '').toUpperCase().slice(0, 13),
      metadata: { order_id: order.id },
    },
  })

  order.preferenceId = pref.id
  await saveOrder(order)

  const url = token.startsWith('TEST-') ? pref.sandbox_init_point || pref.init_point : pref.init_point
  return Response.json({ url, orderId: order.id })
}
