import { defineStore } from 'pinia'
import { supabase, listProducts, getProduct } from '../services/supabase'

const toRow = d => {
  const r = { ...d }
  if (Array.isArray(r.images)) r.images = r.images.map(i => (typeof i === 'string' ? i : i.image)).filter(Boolean)
  ;['brand', 'category', 'brand_name', 'category_name', 'pix_price', 'id', 'created_at', 'search'].forEach(k => delete r[k])
  if (Array.isArray(r.compatibilities)) r.compatibilities = r.compatibilities.map(c => c.marca ? c : { marca: c.maker, modelo: c.model, motor: c.engine, anos: [c.start_year, c.end_year].filter(Boolean).join('-') })
  return r
}

export const useProductStore = defineStore('product', {
  state: () => ({ products: [], currentProduct: null, loading: false, error: null, totalPages: 1, currentPage: 1, totalItems: 0 }),
  actions: {
    async fetchProducts(params = {}) {
      this.loading = true; this.error = null
      try {
        const r = await listProducts(params)
        this.products = r.results; this.totalItems = r.count; this.totalPages = r.pages; this.currentPage = Number(params.page) || 1
      } catch (e) { this.error = 'Erro ao carregar os produtos do catálogo.'; console.error(e) }
      finally { this.loading = false }
    },
    async fetchProductById(id) {
      this.loading = true; this.error = null; this.currentProduct = null
      try { this.currentProduct = await getProduct(id); if (!this.currentProduct) this.error = 'Produto não encontrado.' }
      catch (e) { this.error = 'Erro ao carregar os detalhes do produto.'; console.error(e) }
      finally { this.loading = false }
    },
    async createProduct(productData) {
      this.loading = true; this.error = null
      try {
        const row = toRow(productData)
        if (!row.slug) row.slug = String(row.name || 'produto').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + Date.now().toString(36)
        const { error } = await supabase.from('products').insert(row)
        if (error) throw error
        await this.fetchProducts({ page: 1 }); return true
      } catch (e) { this.error = 'Erro ao cadastrar o produto: ' + (e.message || ''); return false }
      finally { this.loading = false }
    },
    async updateProduct(id, productData) {
      this.loading = true; this.error = null
      try {
        const { error } = await supabase.from('products').update(toRow(productData)).eq('id', id)
        if (error) throw error
        await this.fetchProducts({ page: this.currentPage }); return true
      } catch (e) { this.error = 'Erro ao atualizar o produto: ' + (e.message || ''); return false }
      finally { this.loading = false }
    },
    async deleteProduct(id) {
      this.loading = true; this.error = null
      try {
        const { error } = await supabase.from('products').update({ active: false }).eq('id', id)
        if (error) throw error
        this.products = this.products.filter(p => p.id !== id); return true
      } catch (e) { this.error = 'Erro ao remover o produto.'; return false }
      finally { this.loading = false }
    },
    async uploadImage(file) {
      const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.]+/g, '-')}`
      const { error } = await supabase.storage.from('produtos').upload(path, file, { cacheControl: '31536000', upsert: false })
      if (error) throw error
      return supabase.storage.from('produtos').getPublicUrl(path).data.publicUrl
    }
  }
})
