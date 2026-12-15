import type { MetadataRoute } from 'next'
import { getCatalog } from '@/lib/catalog'
import { siteUrl } from '@/lib/config'

export const revalidate = 3600

// Lista de páginas para Google (decografica.com.ar/sitemap.xml). Se carga en Search Console.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const products = await getCatalog()
  return [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/productos`, changeFrequency: 'weekly', priority: 0.9 },
    ...products.map((p) => ({
      url: `${base}/producto/${p.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
      images: p.images.slice(0, 1),
    })),
  ]
}
