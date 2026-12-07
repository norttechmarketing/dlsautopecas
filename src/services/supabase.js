import { createClient } from '@supabase/supabase-js'
import { DEMO } from '../lib/demo'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_KEY
if (!url || !key) console.error('Configure VITE_SUPABASE_URL e VITE_SUPABASE_KEY no .env')

// Se o Supabase ficar inacessível (ex.: pré-visualização sem rede), cai rápido para os dados de demonstração
// O modo offline vale SÓ para leituras (vitrine) e expira em 30s; pedidos, login e pagamentos sempre vão ao servidor.
let offlineAt = 0
const isOffline = () => Date.now() - offlineAt < 30000
const netFetch = (u, o = {}) => fetch(u, { ...o, signal: o.signal || AbortSignal.timeout(20000) })
const fast = q => isOffline() ? Promise.reject(new Error('offline')) : Promise.race([q, new Promise((_, r) => setTimeout(() => { offlineAt = Date.now(); r(new Error('offline')) }, 8000))])
export const supabase = createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true }, global: { fetch: netFetch } })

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
  if (isOffline()) return demoList(params, page)
  try { return await liveList(params, page) } catch { return demoList(params, page) }
}
async function liveList(params, page) {
  let q = supabase.from('products').select(SELECT, { count: 'exact' }).eq('active', true)
  if (params.search) q = q.textSearch('search', String(params.search).trim().split(/\s+/).map(w => w + ':*').join(' & '), { config: 'portuguese' })
  if (params.category && !isOffline()) q = q.in('category_id', await idsBySlug('categories', 'slug', params.category))
  if (params.brand && !isOffline()) q = q.in('brand_id', await idsBySlug('brands', 'name', params.brand))
  if (params.featured) q = q.eq('featured', true)
  if (params.maker && params.model) { const { data: ids } = await fast(supabase.rpc('vehicle_product_ids', { p_marca: params.maker, p_modelo: params.model, p_ano: Number(params.year) || null })); q = q.in('id', (ids || []).concat(-1)) }
  else if (params.maker) q = q.contains('compatibilities', [{ marca: params.maker }])
  const sort = { price_asc: ['price', true], price_desc: ['price', false], newest: ['created_at', false] }[params.sort] || ['featured', false]
  q = q.order(sort[0], { ascending: sort[1] }).order('id', { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1)
  let data, count, error
  try { ({ data, count, error } = await fast(q)) } catch (e) { error = e }
  if (error) return demoList(params, page)
  return { results: data.map(normalizeProduct), count: count || 0, pages: Math.max(1, Math.ceil((count || 0) / PAGE)) }
}

async function idsBySlug(table, col, csv) {
  const vals = String(csv).split(',').filter(Boolean)
  const { data } = await fast(supabase.from(table).select('id').in(col, vals))
  return (data || []).map(r => r.id).concat(-1)
}

export async function getProduct(idOrSlug) {
  const col = /^\d+$/.test(String(idOrSlug)) ? 'id' : 'slug'
  try {
    const { data, error } = await fast(supabase.from('products').select(SELECT).eq(col, idOrSlug).maybeSingle())
    if (error) throw error
    return normalizeProduct(data)
  } catch { return normalizeProduct(DEMO.products.find(p => String(p[col]) === String(idOrSlug))) }
}

export async function listCategories() {
  try { const { data, error } = await fast(supabase.from('categories').select('id, name, slug, icon').order('sort')); if (error) throw error; return data } catch { return DEMO.categories }
}
export async function listBrands() {
  try { const { data, error } = await fast(supabase.from('brands').select('id, name').order('name')); if (error) throw error; return data } catch { return DEMO.brands }
}

export async function listTestimonials() {
  try { const { data } = await fast(supabase.from('testimonials').select('id, name, city, vehicle, text, rating, photo_url').eq('active', true).order('sort').limit(30))
  return data || [] } catch { return [] }
}
export async function listBanners() {
  try { const { data } = await fast(supabase.from('banners').select('id, title, image_desktop, image_mobile, link').order('sort'))
  return data || [] } catch { return [] }
}

function demoList(params, page) {
  let r = DEMO.products.slice()
  const csv = v => String(v || '').split(',').filter(Boolean)
  if (params.featured) r = r.filter(p => p.featured)
  if (params.category) r = r.filter(p => csv(params.category).includes(p.category.slug))
  if (params.brand) r = r.filter(p => csv(params.brand).includes(p.brand.name))
  if (params.maker) r = r.filter(p => p.compatibilities.some(c => c.marca === params.maker && (!params.model || c.modelo === params.model) && (!params.year || !c.anos || (+params.year >= +c.anos.split('-')[0] && +params.year <= +(c.anos.split('-')[1] || c.anos.split('-')[0])))))
  if (params.search) { const t = String(params.search).toLowerCase(); r = r.filter(p => (p.name + p.sku + p.oem_code + p.description).toLowerCase().includes(t)) }
  if (params.sort === 'price_asc') r.sort((a, b) => a.price - b.price)
  else if (params.sort === 'price_desc') r.sort((a, b) => b.price - a.price)
  else if (params.sort === 'newest') r.sort((a, b) => b.created_at.localeCompare(a.created_at))
  return { results: r.slice((page - 1) * PAGE, page * PAGE).map(normalizeProduct), count: r.length, pages: Math.max(1, Math.ceil(r.length / PAGE)) }
}

// montadoras, modelos e faixas de ano que existem no catálogo (para a busca por veículo)
export async function vehicleOptions() {
  try { const { data, error } = await fast(supabase.rpc('vehicle_options')); if (error) throw error; return data || [] }
  catch {
    return DEMO.products.flatMap(p => p.compatibilities || []).map(c => { const [a, b] = String(c.anos || '').split('-'); return { marca: c.marca, modelo: c.modelo, ano_ini: +a || null, ano_fim: +(b || a) || null } })
  }
}

// ===== Cupons do jogo =====
export async function startGamePlay(name, phone) {
  const { data, error } = await supabase.rpc('start_game_play', { p_name: name, p_phone: phone })
  if (error) throw new Error(error.message)
  return data?.[0]
}
export async function finishGamePlay(playId, distance) {
  const { data, error } = await supabase.rpc('finish_game_play', { p_play_id: playId, p_distance: Math.floor(distance) })
  if (error) throw new Error(error.message)
  return data
}
export async function claimGameCoupon(playId) {
  const { data, error } = await supabase.rpc('claim_game_coupon', { p_play_id: playId })
  if (error) throw new Error(error.message)
  return data?.[0]
}
export async function checkCoupon(code) {
  const { data, error } = await supabase.rpc('check_coupon', { p_code: code })
  if (error) throw new Error(error.message)
  return data ? Number(data) : 0
}

// mais vendidos (pedidos pagos dos últimos 120 dias), na ordem de vendas
export async function listBestSellers(limit = 8) {
  try {
    const { data: top, error } = await fast(supabase.rpc('best_sellers', { p_limit: limit }))
    if (error || !top?.length) return []
    const { data } = await fast(supabase.from('products').select(SELECT).eq('active', true).in('id', top.map(t => t.product_id)))
    const byId = new Map((data || []).map(p => [p.id, p]))
    return top.filter(t => byId.has(t.product_id)).map(t => ({ ...normalizeProduct(byId.get(t.product_id)), sold: Number(t.sold) }))
  } catch { return [] }
}

// ===== Frete por estado =====
export async function quoteShipping(uf, subtotal) {
  try {
    const { data, error } = await fast(supabase.rpc('quote_shipping', { p_uf: uf, p_subtotal: subtotal }))
    if (error) throw error
    return data?.[0] || null // null = frete a combinar
  } catch { return null }
}
export async function shippingInfo() {
  try { const { data } = await fast(supabase.from('store_settings').select('value').eq('key', 'shipping').maybeSingle()); return data?.value || {} } catch { return {} }
}

// cotação no Melhor Envio (servidor). Retorna { quote_id, options } ou { fallback: true }
export async function quoteMelhorEnvio(cep, items) {
  try {
    const { data, error } = await supabase.functions.invoke('melhorenvio-quote', { body: { cep, items } })
    if (error) { let b = {}; try { b = await error.context.json() } catch {} ; return { fallback: true, error: b.error } }
    return data
  } catch { return { fallback: true } }
}
