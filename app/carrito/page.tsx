'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/cart'
import { SHIPPING, formatARS } from '@/lib/config'
import { freeShippingHint, quoteShipping } from '@/lib/shipping'
import type { ShippingMethod } from '@/lib/types'
import './carrito.css'

export default function Carrito() {
  const { items, subtotal, setQty, remove } = useCart()
  const [method, setMethod] = useState<ShippingMethod>('zona')
  const [zoneId, setZoneId] = useState(SHIPPING.zones[0]?.id)
  const [buyer, setBuyer] = useState({ name: '', email: '', phone: '', address: '', city: '', zip: '', notes: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const ship = quoteShipping({ method, zoneId }, subtotal)
  const total = subtotal + (ship?.cost ?? 0)
  const set = (k: keyof typeof buyer) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setBuyer({ ...buyer, [k]: e.target.value })

  async function pay(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          lines: items.map((i) => ({ productId: i.productId, variantId: i.variantId, qty: i.qty })),
          shipping: { method, zoneId },
          buyer,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error || 'No pudimos iniciar el pago.')
      window.location.href = data.url
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No pudimos iniciar el pago.')
      setBusy(false)
    }
  }

  if (!items.length)
    return (
      <section className="band">
        <div className="wrap" style={{ textAlign: 'center', padding: '40px 0' }}>
          <h1 style={{ fontSize: 36, marginBottom: 12 }}>Tu carrito está vacío</h1>
          <p className="mute">Elegí un cartel, una lona o algo para tu hogar.</p>
          <Link className="btn m" href="/productos">Ver productos</Link>
        </div>
      </section>
    )

  return (
    <section className="band">
      <form className="wrap co" onSubmit={pay}>
        <div className="co-left">
          <h1>Tu pedido</h1>
          <ul className="co-items">
            {items.map((it, i) => (
              <li key={it.productId + (it.variantId || '')}>
                <Link href={`/producto/${it.slug}`} className="co-pic">
                  {it.image ? <img src={it.image} alt="" /> : <span />}
                </Link>
                <div>
                  <Link href={`/producto/${it.slug}`} className="co-t">{it.title}</Link>
                  {it.variantLabel && <div className="mute" style={{ fontSize: 14 }}>{it.variantLabel}</div>}
                  <div className="co-row">
                    <div className="qty">
                      <button type="button" onClick={() => setQty(i, it.qty - 1)} aria-label="Restar uno">−</button>
                      <span>{it.qty}</span>
                      <button type="button" onClick={() => setQty(i, it.qty + 1)} aria-label="Sumar uno">+</button>
                    </div>
                    <button type="button" className="co-rm" onClick={() => remove(i)}>Quitar</button>
                    <b>{formatARS(it.price * it.qty)}</b>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <h2>Entrega</h2>
          <div className="co-ship">
            {SHIPPING.zones.map((z) => (
              <label key={z.id} className={method === 'zona' && zoneId === z.id ? 'on' : ''}>
                <input type="radio" name="ship" checked={method === 'zona' && zoneId === z.id} onChange={() => { setMethod('zona'); setZoneId(z.id) }} />
                <span>Envío a {z.label}</span>
                <b>{subtotal >= SHIPPING.freeFrom ? 'Gratis' : formatARS(z.cost)}</b>
              </label>
            ))}
            {SHIPPING.pickup.enabled && (
              <label className={method === 'retiro' ? 'on' : ''}>
                <input type="radio" name="ship" checked={method === 'retiro'} onChange={() => setMethod('retiro')} />
                <span>{SHIPPING.pickup.label}<small>{SHIPPING.pickup.detail}</small></span>
                <b>Gratis</b>
              </label>
            )}
            {SHIPPING.coordinate.enabled && (
              <label className={method === 'coordinar' ? 'on' : ''}>
                <input type="radio" name="ship" checked={method === 'coordinar'} onChange={() => setMethod('coordinar')} />
                <span>{SHIPPING.coordinate.label}<small>{SHIPPING.coordinate.detail}</small></span>
                <b>A coordinar</b>
              </label>
            )}
          </div>
          <p className="note">{freeShippingHint(subtotal)}</p>

          <h2>Tus datos</h2>
          <div className="co-form">
            <label className="field">Nombre y apellido<input required autoComplete="name" value={buyer.name} onChange={set('name')} /></label>
            <label className="field">Email<input required type="email" autoComplete="email" value={buyer.email} onChange={set('email')} /></label>
            <label className="field">WhatsApp / teléfono<input required type="tel" autoComplete="tel" value={buyer.phone} onChange={set('phone')} /></label>
            {method === 'zona' && (
              <>
                <label className="field">Dirección<input required autoComplete="street-address" value={buyer.address} onChange={set('address')} /></label>
                <label className="field">Localidad<input required autoComplete="address-level2" value={buyer.city} onChange={set('city')} /></label>
                <label className="field">Código postal<input autoComplete="postal-code" value={buyer.zip} onChange={set('zip')} /></label>
              </>
            )}
            <label className="field wide">Nombre del negocio y texto para el diseño (opcional)<textarea rows={3} value={buyer.notes} onChange={set('notes')} placeholder="Ej: Verdulería Don Luis — Frutas y verduras frescas" /></label>
          </div>
        </div>

        <aside className="co-sum">
          <div className="co-line"><span>Subtotal</span><span>{formatARS(subtotal)}</span></div>
          <div className="co-line"><span>{ship?.label ?? 'Envío'}</span><span>{ship ? (ship.cost ? formatARS(ship.cost) : method === 'coordinar' ? 'A coordinar' : 'Gratis') : '—'}</span></div>
          <div className="co-line co-tot"><span>Total</span><span>{formatARS(total)}</span></div>
          <button className="btn mp" disabled={busy} style={{ width: '100%' }}>
            {busy ? 'Abriendo Mercado Pago…' : 'Pagar con Mercado Pago'}
          </button>
          {error && <p className="co-err" role="alert">{error}</p>}
          <p className="note">Vas a pagar en Mercado Pago con tarjeta, débito o dinero en cuenta. Esta página no guarda datos de tarjetas.</p>
        </aside>
      </form>
    </section>
  )
}
