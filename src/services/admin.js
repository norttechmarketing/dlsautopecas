import { supabase } from './supabase'

export const STATUS = {
  aguardando_pagamento: { l: 'Aguardando pagamento', c: 'warn' },
  pago: { l: 'Pago', c: 'ok' },
  separando: { l: 'Separando', c: 'info' },
  enviado: { l: 'Enviado', c: 'info' },
  entregue: { l: 'Entregue', c: 'done' },
  cancelado: { l: 'Cancelado', c: 'bad' }
}
export const PAY = { pix: 'PIX', cartao: 'Cartão', boleto: 'Boleto', deposito: 'Depósito' }
export const slugify = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const must = ({ data, error, count }) => { if (error) throw error; return count != null ? { data, count } : data }

export const admin = {
  orders: (status) => { let q = supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(500); if (status) q = q.eq('status', status); return q.then(must) },
  setOrderStatus: (id, status) => supabase.from('orders').update({ status }).eq('id', id).then(must),
  products: () => supabase.from('products').select('*, brand:brands(id,name), category:categories(id,name,slug)').order('created_at', { ascending: false }).then(must),
  saveProduct: (row) => {
    // id é gerado pelo banco: nunca enviar no corpo (update/insert)
    const { id, created_at, ...data } = row
    return (id ? supabase.from('products').update(data).eq('id', id) : supabase.from('products').insert(data)).select().single().then(must)
  },
  deleteProduct: id => supabase.from('products').delete().eq('id', id).then(must),
  categories: () => supabase.from('categories').select('*').order('sort').then(must),
  brands: () => supabase.from('brands').select('*').order('name').then(must),
  addCategory: name => {
    const slug = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    return supabase.from('categories').insert({ name, slug, sort: 999 }).select().single().then(must)
  },
  addBrand: name => supabase.from('brands').insert({ name }).select().single().then(must),
  banners: () => supabase.from('banners').select('*').order('sort').then(must),
  saveBanner: ({ id, created_at, ...data }) => (id ? supabase.from('banners').update(data).eq('id', id) : supabase.from('banners').insert(data)).select().single().then(must),
  testimonials: () => supabase.from('testimonials').select('*').order('sort').order('created_at', { ascending: false }).then(must),
  saveTestimonial: ({ id, created_at, ...data }) => (id ? supabase.from('testimonials').update(data).eq('id', id) : supabase.from('testimonials').insert(data)).select().single().then(must),
  deleteTestimonial: id => supabase.from('testimonials').delete().eq('id', id).then(must),
  plays: () => supabase.from('game_plays').select('*').order('started_at', { ascending: false }).limit(5000).then(must),
  coupons: () => supabase.from('coupons').select('*').order('created_at', { ascending: false }).limit(5000).then(must),
  rates: () => supabase.from('shipping_rates').select('*').order('uf').then(must),
  saveRates: rows => supabase.from('shipping_rates').upsert(rows).select().then(must),
  deleteRate: uf => supabase.from('shipping_rates').delete().eq('uf', uf).then(must),
  setting: key => supabase.from('store_settings').select('value').eq('key', key).maybeSingle().then(r => (r.data?.value || {})),
  saveSetting: (key, value) => supabase.from('store_settings').upsert({ key, value }).then(must),
  saveOrderFields: (id, patch) => supabase.from('orders').update(patch).eq('id', id).then(must),
  async sendToMelhorEnvio(order_id, force = false) {
    const { data, error } = await supabase.functions.invoke('melhorenvio-cart', { body: { order_id, force } })
    if (error) { let m = ''; try { m = (await error.context.json()).error } catch {} ; throw new Error(m || 'Falha ao enviar ao Melhor Envio') }
    return data
  },
  deleteBanner: id => supabase.from('banners').delete().eq('id', id).then(must),
  async upload(file, folder = 'produtos') {
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase()
    const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { error } = await supabase.storage.from('produtos').upload(path, file, { cacheControl: '31536000', upsert: false, contentType: file.type })
    if (error) throw error
    return supabase.storage.from('produtos').getPublicUrl(path).data.publicUrl
  }
}
export const brl = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0)
export const dt = v => v ? new Date(v).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '-'
export const imgUrl = u => !u ? '' : u.startsWith('/') ? import.meta.env.BASE_URL + u.slice(1) : u
