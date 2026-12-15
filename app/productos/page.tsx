import type { Metadata } from 'next'
import CatalogBrowser from '@/components/CatalogBrowser'
import { categoriesOf, getCatalog } from '@/lib/catalog'
import './productos.css'

export const metadata: Metadata = { title: 'Productos' }

export default async function Productos({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const [{ cat }, products] = await Promise.all([searchParams, getCatalog()])
  return (
    <section className="band">
      <div className="wrap">
        <h1 style={{ fontSize: 'clamp(32px,4vw,48px)', marginBottom: 18 }}>Productos</h1>
        <CatalogBrowser key={cat || 'all'} products={products} categories={categoriesOf(products)} initialCat={cat} />
      </div>
    </section>
  )
}
