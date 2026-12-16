import type { Metadata } from 'next'
import { isAdmin } from '@/lib/auth'
import { getCatalog } from '@/lib/catalog'
import { formatARS } from '@/lib/config'
import { getMlToken } from '@/lib/ml'
import { listOrders } from '@/lib/orders'
import { getRedis } from '@/lib/redis'
import ImportPanel from './ImportPanel'
import './admin.css'

export const metadata: Metadata = { title: 'Panel', robots: { index: false } }
export const dynamic = 'force-dynamic'

const STATUS: Record<string, string> = {
  approved: 'Pagado',
  pendiente: 'Sin pagar',
  pending: 'Pago pendiente',
  in_process: 'En revisión',
  rejected: 'Rechazado',
  cancelled: 'Cancelado',
  refunded: 'Devuelto',
  charged_back: 'Contracargo',
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ error?: string; ml?: string }> }) {
  const sp = await searchParams

  if (!(await isAdmin()))
    return (
      <section className="band">
        <form className="wrap adm-login" method="post" action="/api/admin/login">
          <h1>Panel de la tienda</h1>
          {!process.env.ADMIN_PASSWORD && <p className="err">Falta configurar ADMIN_PASSWORD en Vercel.</p>}
          <label className="field">Contraseña<input type="password" name="password" required autoComplete="current-password" /></label>
          {sp.error && <p className="err">Contraseña incorrecta.</p>}
          <button className="btn">Entrar</button>
        </form>
      </section>
    )

  const redisOk = !!getRedis()
  const [orders, catalog, tok] = redisOk ? await Promise.all([listOrders(), getCatalog(), getMlToken().catch(() => null)]) : [[], await getCatalog(), null]
  const missing = [
    !process.env.MP_ACCESS_TOKEN && 'MP_ACCESS_TOKEN (Mercado Pago)',
    !redisOk && 'Upstash Redis (Storage)',
    !(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) && 'Vercel Blob (Storage)',
    !process.env.ML_CLIENT_ID && 'ML_CLIENT_ID / ML_CLIENT_SECRET (Mercado Libre)',
    !process.env.SITE_URL && 'SITE_URL (dirección de la tienda)',
  ].filter(Boolean)

  return (
    <section className="band">
      <div className="wrap adm">
        <div className="adm-hd">
          <h1>Panel de la tienda</h1>
          <form method="post" action="/api/admin/login"><input type="hidden" name="logout" value="1" /><button className="btn ghost">Salir</button></form>
        </div>

        {missing.length > 0 && (
          <div className="adm-card warn">
            <h2>Falta configurar</h2>
            <ul>{missing.map((m) => <li key={m as string}>{m}</li>)}</ul>
          </div>
        )}
        {sp.ml === 'ok' && <p className="ok">Mercado Libre quedó conectado.</p>}
        {sp.ml === 'error' && <p className="err">No se pudo conectar Mercado Libre. Revisá la URL de redirección de tu app.</p>}

        {redisOk && <ImportPanel connected={!!tok} catalogCount={catalog.length} />}

        <div className="adm-card">
          <h2>Pedidos</h2>
          {orders.length === 0 ? (
            <p className="mute">Todavía no hay pedidos.</p>
          ) : (
            <div className="scroll">
              <table>
                <thead>
                  <tr><th>Fecha</th><th>Pedido</th><th>Cliente</th><th>Productos</th><th>Entrega</th><th>Total</th><th>Estado</th></tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{new Date(o.createdAt).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', dateStyle: 'short', timeStyle: 'short' })}</td>
                      <td><b>{o.id.slice(0, 8).toUpperCase()}</b></td>
                      <td>
                        {o.buyer.name}
                        <br />
                        <a href={`https://wa.me/${o.buyer.phone.replace(/\D/g, '')}`}>{o.buyer.phone}</a>
                        <br />
                        <span className="mute">{o.buyer.email}</span>
                      </td>
                      <td>
                        {o.items.map((i, k) => <div key={k}>{i.qty} × {i.title}</div>)}
                        {o.buyer.notes && <div className="mute">“{o.buyer.notes}”</div>}
                      </td>
                      <td>
                        {o.shipping.label}
                        {o.buyer.address && <div className="mute">{o.buyer.address}, {o.buyer.city} {o.buyer.zip}</div>}
                      </td>
                      <td>{formatARS(o.total)}</td>
                      <td><span className={`st st-${o.status}`}>{STATUS[o.status] ?? o.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
