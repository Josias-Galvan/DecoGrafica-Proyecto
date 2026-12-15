'use client'

import { useMemo, useState } from 'react'
import ProductCard from './ProductCard'
import type { Product } from '@/lib/types'

export default function CatalogBrowser({ products, categories, initialCat }: { products: Product[]; categories: { name: string; count: number }[]; initialCat?: string }) {
  const [cat, setCat] = useState(initialCat && categories.some((c) => c.name === initialCat) ? initialCat : '')
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('rel')

  const list = useMemo(() => {
    const words = q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean)
    const out = products.filter((p) => {
      if (cat && p.category !== cat) return false
      if (!words.length) return true
      const hay = (p.title + ' ' + p.category + ' ' + p.variants.map((v) => v.label).join(' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      return words.every((w) => hay.includes(w))
    })
    if (sort === 'lo') out.sort((a, b) => a.price - b.price)
    if (sort === 'hi') out.sort((a, b) => b.price - a.price)
    return out
  }, [products, cat, q, sort])

  return (
    <>
      <div className="cat-tools">
        <input type="search" placeholder="Buscar: kiosco, 180x50, madera…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar productos" />
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Ordenar">
          <option value="rel">Destacados</option>
          <option value="lo">Menor precio</option>
          <option value="hi">Mayor precio</option>
        </select>
      </div>
      <div className="cat-tabs">
        <button aria-pressed={cat === ''} onClick={() => setCat('')}>Todo <small>{products.length}</small></button>
        {categories.map((c) => (
          <button key={c.name} aria-pressed={cat === c.name} onClick={() => setCat(c.name)}>
            {c.name} <small>{c.count}</small>
          </button>
        ))}
      </div>
      {list.length ? (
        <div className="grid">
          {list.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      ) : (
        <p className="mute" style={{ padding: '40px 0' }}>No encontramos productos con esa búsqueda.</p>
      )}
    </>
  )
}
