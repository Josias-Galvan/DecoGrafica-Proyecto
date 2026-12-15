import Link from 'next/link'
import { formatARS } from '@/lib/config'
import type { Product } from '@/lib/types'

const COLORS = ['#e6007e', '#7b2ff7', '#00b4e6', '#ff7a00', '#0a7f3f']

export function ProductImage({ product, src, alt }: { product: Product; src?: string; alt?: string }) {
  const url = src ?? product.images[0]
  if (url) return <img src={url} alt={alt ?? product.title} loading="lazy" />
  const c = COLORS[product.title.length % COLORS.length]
  return (
    <div className="ph" style={{ background: `linear-gradient(135deg, ${c}, #141414)` }} role="img" aria-label={product.title}>
      {product.title}
    </div>
  )
}

export default function ProductCard({ product }: { product: Product }) {
  const hasOff = product.originalPrice && product.originalPrice > product.price
  return (
    <Link className="card" href={`/producto/${product.slug}`}>
      <div className="pic">
        <ProductImage product={product} />
      </div>
      <div className="body">
        {hasOff ? <span className="tag" style={{ alignSelf: 'flex-start' }}>{Math.round((1 - product.price / product.originalPrice!) * 100)}% OFF</span> : null}
        <h3>{product.title}</h3>
        <div className="price">
          {formatARS(product.price)}
          {hasOff ? <s>{formatARS(product.originalPrice!)}</s> : null}
        </div>
      </div>
    </Link>
  )
}
