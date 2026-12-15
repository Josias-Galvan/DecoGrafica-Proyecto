import type { Metadata } from 'next'
import Link from 'next/link'
import { getOrder } from '@/lib/orders'
import { getRedis } from '@/lib/redis'
import { formatARS, waLink } from '@/lib/config'
import ClearCart from './ClearCart'

export const metadata: Metadata = { title: 'Tu pedido', robots: { index: false } }
export const dynamic = 'force-dynamic'

const TEXT: Record<string, { t: string; d: string }> = {
  approved: { t: '¡Pago aprobado!', d: 'Recibimos tu pago. Te escribimos por WhatsApp con la prueba del diseño antes de imprimir.' },
  pending: { t: 'Pago pendiente', d: 'Mercado Pago está procesando el pago. Cuando se acredite te avisamos.' },
  in_process: { t: 'Pago en revisión', d: 'Mercado Pago está revisando el pago. Puede tardar unas horas.' },
  rejected: { t: 'El pago no se aprobó', d: 'Podés volver al carrito e intentar con otro medio de pago.' },
}

export default async function Pedido({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams
  const id = sp.id || sp.external_reference || ''
  const order = id && getRedis() ? await getOrder(id).catch(() => null) : null
  // Mercado Pago agrega ?status=... al volver; el pedido guardado se actualiza por el webhook.
  const status = (order?.status !== 'pendiente' && order?.status) || sp.collection_status || sp.status || 'pending'
  const info = TEXT[status] ?? TEXT.pending
  const short = id.slice(0, 8).toUpperCase()

  return (
    <section className="band">
      <div className="wrap" style={{ maxWidth: 720 }}>
        {status === 'approved' && <ClearCart />}
        <h1 style={{ fontSize: 'clamp(32px,4vw,46px)', marginBottom: 12 }}>{info.t}</h1>
        <p style={{ fontSize: 18 }}>{info.d}</p>
        {short && <p className="mute">Número de pedido: <b>{short}</b></p>}

        {order && (
          <div style={{ background: 'var(--soft)', borderRadius: 16, padding: 20, margin: '20px 0' }}>
            {order.items.map((i, k) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
                <span>{i.qty} × {i.title}</span>
                <span>{formatARS(i.unitPrice * i.qty)}</span>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
              <span>{order.shipping.label}</span>
              <span>{order.shipping.cost ? formatARS(order.shipping.cost) : order.shipping.method === 'coordinar' ? 'A coordinar' : 'Gratis'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, paddingTop: 10, borderTop: '2px solid var(--ink)', fontWeight: 700 }}>
              <span>Total</span>
              <span>{formatARS(order.total)}</span>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <a className="btn wa" href={waLink(`Hola Deco Gráfica! Hice el pedido ${short}.`)} target="_blank" rel="noopener">
            Escribinos por WhatsApp
          </a>
          {status === 'rejected' ? (
            <Link className="btn m" href="/carrito">Volver al carrito</Link>
          ) : (
            <Link className="btn ghost" href="/productos">Seguir comprando</Link>
          )}
        </div>
      </div>
    </section>
  )
}
