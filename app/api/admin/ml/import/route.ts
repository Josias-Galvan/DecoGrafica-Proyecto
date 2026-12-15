import { put } from '@vercel/blob'
import { revalidatePath } from 'next/cache'
import { isAdmin } from '@/lib/auth'
import { CATALOG_KEY, slugify } from '@/lib/catalog'
import { getMlToken, ml } from '@/lib/ml'
import { requireRedis } from '@/lib/redis'
import type { Product, Variant } from '@/lib/types'

export const maxDuration = 300

const BATCH = 10
const MAX_PICS = 8

type MlPicture = { id: string; secure_url?: string; url?: string }
type MlItem = {
  id: string
  title: string
  price: number
  original_price?: number | null
  available_quantity: number
  category_id: string
  permalink: string
  status: string
  pictures: MlPicture[]
  variations?: { id: number; price: number; available_quantity: number; picture_ids: string[]; attribute_combinations: { name: string; value_name: string | null }[] }[]
}

// Copia cada foto a Vercel Blob una sola vez y recuerda la URL nueva.
async function copyPicture(itemId: string, pic: MlPicture) {
  const r = requireRedis()
  const cached = await r.hget<string>('img:map', pic.id)
  if (cached) return cached
  const src = (pic.secure_url || pic.url || '').replace(/^http:/, 'https:')
  if (!src) return null
  const res = await fetch(src)
  if (!res.ok) return null
  const type = res.headers.get('content-type') || 'image/jpeg'
  const ext = type.includes('webp') ? 'webp' : type.includes('png') ? 'png' : 'jpg'
  const blob = await put(`productos/${itemId}/${pic.id}.${ext}`, await res.arrayBuffer(), {
    access: 'public',
    contentType: type,
    addRandomSuffix: false,
    allowOverwrite: true,
  })
  await r.hset('img:map', { [pic.id]: blob.url })
  return blob.url
}

async function categoryName(id: string, token: string) {
  const r = requireRedis()
  const cached = await r.hget<string>('ml:cats', id)
  if (cached) return cached
  try {
    const c = await ml<{ name: string }>(`/categories/${id}`, token)
    await r.hset('ml:cats', { [id]: c.name })
    return c.name
  } catch {
    return 'Otros'
  }
}

async function toProduct(it: MlItem, token: string): Promise<Product> {
  const pics = it.pictures.slice(0, MAX_PICS)
  const urls = new Map<string, string>()
  for (const p of pics) {
    const u = await copyPicture(it.id, p).catch(() => null)
    if (u) urls.set(p.id, u)
  }
  // Las fotos de variantes pueden no estar entre las primeras: copiarlas también.
  for (const v of it.variations ?? []) {
    for (const pid of v.picture_ids.slice(0, 3)) {
      if (urls.has(pid)) continue
      const p = it.pictures.find((x) => x.id === pid)
      if (p) {
        const u = await copyPicture(it.id, p).catch(() => null)
        if (u) urls.set(pid, u)
      }
    }
  }

  let description = ''
  try {
    description = (await ml<{ plain_text: string }>(`/items/${it.id}/description`, token)).plain_text || ''
  } catch {}

  const variants: Variant[] = (it.variations ?? []).map((v) => ({
    id: String(v.id),
    label: v.attribute_combinations.map((a) => `${a.name}: ${a.value_name ?? ''}`).join(' · ') || `Opción ${v.id}`,
    price: v.price || it.price,
    stock: v.available_quantity,
    images: v.picture_ids.map((id) => urls.get(id)).filter((x): x is string => !!x),
  }))

  return {
    id: it.id,
    slug: `${slugify(it.title)}-${it.id.slice(-6).toLowerCase()}`,
    title: it.title,
    price: it.price,
    originalPrice: it.original_price ?? null,
    category: await categoryName(it.category_id, token),
    images: pics.map((p) => urls.get(p.id)).filter((x): x is string => !!x),
    description: description.trim(),
    variants,
    stock: it.available_quantity,
    mlUrl: it.permalink,
  }
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: 'No autorizado' }, { status: 401 })
  const r = requireRedis()
  const { step, offset = 0 } = await req.json()

  try {
    if (step === 'publish') {
      const draft = await r.lrange<Product>('import:draft', 0, -1)
      if (!draft.length) return Response.json({ error: 'No hay nada importado para publicar.' }, { status: 400 })
      const seen = new Set<string>()
      const unique = draft.filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
      await r.set(CATALOG_KEY, unique)
      revalidatePath('/', 'layout')
      return Response.json({ published: unique.length })
    }

    const tok = await getMlToken()
    if (!tok) return Response.json({ error: 'Conectá Mercado Libre primero.' }, { status: 400 })

    if (step === 'list') {
      const ids: string[] = []
      let scroll = ''
      for (let guard = 0; guard < 100; guard++) {
        const q = `/users/${tok.user_id}/items/search?status=active&search_type=scan&limit=100${scroll ? `&scroll_id=${scroll}` : ''}`
        const page = await ml<{ results: string[]; scroll_id?: string }>(q, tok.access_token)
        if (!page.results?.length) break
        ids.push(...page.results)
        scroll = page.scroll_id || ''
        if (!scroll) break
      }
      await r.set('import:ids', ids)
      await r.del('import:draft')
      return Response.json({ total: ids.length })
    }

    if (step === 'batch') {
      const ids = (await r.get<string[]>('import:ids')) || []
      const slice = ids.slice(offset, offset + BATCH)
      if (!slice.length) return Response.json({ done: ids.length, total: ids.length })
      const res = await ml<{ code: number; body: MlItem }[]>(`/items?ids=${slice.join(',')}`, tok.access_token)
      const errors: string[] = []
      for (const row of res) {
        if (row.code !== 200 || row.body.status !== 'active') continue
        try {
          const p = await toProduct(row.body, tok.access_token)
          await r.rpush('import:draft', p)
        } catch (e) {
          errors.push(`${row.body.id}: ${e instanceof Error ? e.message : 'error'}`)
        }
      }
      return Response.json({ done: Math.min(offset + BATCH, ids.length), total: ids.length, errors })
    }

    return Response.json({ error: 'Paso desconocido' }, { status: 400 })
  } catch (e) {
    console.error(e)
    return Response.json({ error: e instanceof Error ? e.message : 'Error importando' }, { status: 500 })
  }
}
