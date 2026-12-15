import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import ProductBuy from '@/components/ProductBuy'
import ProductCard from '@/components/ProductCard'
import { getCatalog, getProduct } from '@/lib/catalog'
import '../producto.css'

export const revalidate = 300

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug)
  if (!p) return { title: 'Producto no encontrado' }
  return {
    title: p.title,
    description: p.description.slice(0, 160),
    openGraph: { title: p.title, images: p.images.slice(0, 1) },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const p = await getProduct(slug)
  if (!p) notFound()
  const related = (await getCatalog()).filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)

  return (
    <>
      <section className="band">
        <div className="wrap">
          <nav className="crumbs">
            <Link href="/productos">Productos</Link> › <Link href={`/productos?cat=${encodeURIComponent(p.category)}`}>{p.category}</Link>
          </nav>
          <ProductBuy product={p} />
          {p.description && (
            <div className="pd-desc">
              <h2>Descripción</h2>
              {p.description.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
        </div>
      </section>
      {related.length > 0 && (
        <section className="band" style={{ background: 'var(--soft)' }}>
          <div className="wrap">
            <h2 style={{ fontSize: 30, marginBottom: 18 }}>También te puede interesar</h2>
            <div className="grid">
              {related.map((r) => (
                <ProductCard key={r.id} product={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
