import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY
if (!url || !key) console.error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_KEY no .env')

export const supabase = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true } })

const PAGE = 12
const SELECT = 'id, slug, name, sku, oem_code, description, condition, price, compare_at_price, stock, images, specs, compatibilities, featured, created_at, brand:brands(id, name), category:categories(id, name, slug)'

// Converte a linha do banco para o formato usado pelas telas
export function normalizeProduct(p) {
  if (!p) return null
  return {
    ...p,
    price: Number(p.price),
    compare_at_price: p.compare_at_price != null ? Number(p.compare_at_price) : null,
    pix_price: Math.round(Number(p.price) * 95) / 100,
    images: (p.images || []).map(u => ({ image: u.startsWith('/') ? import.meta.env.BASE_URL + u.slice(1) : u })),
    brand_name: p.brand?.name || '',
    category_name: p.category?.name || '',
    compatibilities: (p.compatibilities || []).map(c => {
      const [start_year, end_year] = String(c.anos || '').split('-')
      return { maker: c.marca, model: c.modelo, engine: c.motor, start_year, end_year }
    })
  }
}

export async function listProducts(params = {}) {
  const page = Math.max(1, Number(params.page) || 1)
  let q = supabase.from('products').select(SELECT, { count: 'exact' }).eq('active', true)
  if (params.search) q = q.textSearch('search', String(params.search).trim().split(/\s+/).map(w => w + ':*').join(' & '), { config: 'portuguese' })
  if (params.category) q = q.in('category_id', await idsBySlug('categories', 'slug', params.category))
  if (params.brand) q = q.in('brand_id', await idsBySlug('brands', 'name', params.brand))
  if (params.featured) q = q.eq('featured', true)
  if (params.maker) q = q.contains('compatibilities', [{ marca: params.maker }])
  const sort = { price_asc: ['price', true], price_desc: ['price', false], newest: ['created_at', false] }[params.sort] || ['featured', false]
  q = q.order(sort[0], { ascending: sort[1] }).order('id', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1)
  const { data, count, error } = await q
  if (error) throw error
  return { results: data.map(normalizeProduct), count: count || 0, pages: Math.max(1, Math.ceil((count || 0) / PAGE)) }
}

async function idsBySlug(table, col, csv) {
  const vals = String(csv).split(',').filter(Boolean)
  const { data } = await supabase.from(table).select('id').in(col, vals)
  return (data || []).map(r => r.id).concat(-1)
}

export async function getProduct(idOrSlug) {
  const col = /^\d+$/.test(String(idOrSlug)) ? 'id' : 'slug'
  const { data, error } = await supabase.from('products').select(SELECT).eq(col, idOrSlug).maybeSingle()
  if (error) throw error
  return normalizeProduct(data)
}

export async function listCategories() {
  const { data } = await supabase.from('categories').select('id, name, slug, icon').order('sort')
  return data || []
}
export async function listBrands() {
  const { data } = await supabase.from('brands').select('id, name').order('name')
  return data || []
}

export async function listBanners() {
  const { data } = await supabase.from('banners').select('id, title, image_desktop, image_mobile, link').order('sort')
  return data || []
}
