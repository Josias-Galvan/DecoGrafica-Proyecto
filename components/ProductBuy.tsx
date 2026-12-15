'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useCart } from '@/lib/cart'
import { formatARS, waLink } from '@/lib/config'
import { ProductImage } from './ProductCard'
import type { Product } from '@/lib/types'

export default function ProductBuy({ product }: { product: Product }) {
  const { add } = useCart()
  const [vi, setVi] = useState(0)
  const [qty, setQty] = useState(1)
  const [img, setImg] = useState(0)
  const [added, setAdded] = useState(false)

  const variant = product.variants[vi]
  const price = variant?.price ?? product.price
  const stock = variant ? variant.stock : product.stock
  const images = variant?.images.length ? variant.images : product.images
  const shown = images[Math.min(img, images.length - 1)]
  const hasOff = product.originalPrice && product.originalPrice > price

  const onAdd = () => {
    add(
      {
        productId: product.id,
        variantId: variant?.id,
        title: product.title,
        variantLabel: variant?.label,
        price,
        image: images[0],
        slug: product.slug,
      },
      qty,
    )
    setAdded(true)
  }

  return (
    <div className="pd">
      <div className="pd-gal">
        <div className="pd-main">
          <ProductImage product={product} src={shown} />
        </div>
        {images.length > 1 && (
          <div className="pd-thumbs">
            {images.map((src, i) => (
              <button key={src} aria-pressed={i === img} onClick={() => setImg(i)} aria-label={`Foto ${i + 1}`}>
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pd-info">
        <p className="pd-cat">{product.category}</p>
        <h1>{product.title}</h1>
        <div className="price" style={{ fontSize: 34 }}>
          {formatARS(price)}
          {hasOff ? <s>{formatARS(product.originalPrice!)}</s> : null}
        </div>

        {product.variants.length > 0 && (
          <label className="field">
            Opción
            <select
              value={vi}
              onChange={(e) => {
                setVi(+e.target.value)
                setImg(0)
                setAdded(false)
              }}
            >
              {product.variants.map((v, i) => (
                <option key={v.id} value={i} disabled={v.stock < 1}>
                  {v.label}
                  {v.price !== product.price ? ` · ${formatARS(v.price)}` : ''}
                  {v.stock < 1 ? ' (sin stock)' : ''}
                </option>
              ))}
            </select>
          </label>
        )}

        <div className="pd-buy">
          <div className="qty" aria-label="Cantidad">
            <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Restar uno">−</button>
            <span>{qty}</span>
            <button onClick={() => setQty(Math.min(Math.max(stock, 1), qty + 1))} aria-label="Sumar uno">+</button>
          </div>
          <button className="btn m" onClick={onAdd} disabled={stock < 1} style={{ flex: 1 }}>
            {stock < 1 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
        {added && (
          <p className="pd-ok">
            Agregado. <Link href="/carrito">Ir al carrito y pagar</Link>
          </p>
        )}

        <ul className="pd-perks">
          <li>Pagás con Mercado Pago: tarjeta, débito o dinero en cuenta.</li>
          <li>Te mandamos el diseño con el nombre de tu negocio para aprobar antes de imprimir.</li>
          <li>Envío por zona, retiro en el taller o a coordinar.</li>
        </ul>

        <a className="btn wa" href={waLink(`Hola Deco Gráfica! Tengo una consulta sobre: ${product.title}`)} target="_blank" rel="noopener">
          Consultar por WhatsApp
        </a>
      </div>
    </div>
  )
}
