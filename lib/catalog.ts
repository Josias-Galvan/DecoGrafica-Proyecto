import { getRedis } from './redis'
import { SEED } from './seed'
import type { Product } from './types'

export const CATALOG_KEY = 'catalog:v1'

export async function getCatalog(): Promise<Product[]> {
  const r = getRedis()
  if (!r) return SEED
  try {
    const data = await r.get<Product[]>(CATALOG_KEY)
    return data && data.length ? data : SEED
  } catch (e) {
    console.error('No se pudo leer el catálogo', e)
    return SEED
  }
}

export async function getProduct(slug: string) {
  const all = await getCatalog()
  return all.find((p) => p.slug === slug) ?? null
}

export function categoriesOf(products: Product[]) {
  const m = new Map<string, number>()
  for (const p of products) m.set(p.category, (m.get(p.category) || 0) + 1)
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([name, count]) => ({ name, count }))
}

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)
