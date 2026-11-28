import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'
import { useCartStore } from './cartStore'

export const useOrderStore = defineStore('order', {
  state: () => ({ loading: false, error: null, lastOrder: null, orders: [] }),
  actions: {
    // orderData: { customer: {name,email,phone,cpf}, address: {...}, items: [{product_id, quantity}], payment_method }
    async createOrder(orderData) {
      this.loading = true; this.error = null
      try {
        const items = (orderData.items || []).map(i => ({ product_id: i.product_id ?? i.product ?? i.id, quantity: i.quantity }))
        const { data, error } = await supabase.rpc('create_order', {
          p_customer: orderData.customer || { name: orderData.full_name || orderData.name, email: orderData.email, phone: orderData.phone, cpf: orderData.cpf },
          p_address: orderData.address || orderData.shipping_address || {},
          p_items: items,
          p_payment: orderData.payment_method || 'pix'
        })
        if (error) throw error
        this.lastOrder = { id: data[0].order_id, code: data[0].order_code, total: Number(data[0].order_total) }
        useCartStore().clearCart(); return true
      } catch (e) { this.error = e.message?.includes('Estoque') || e.message?.includes('incompletos') ? e.message : 'Erro ao processar o pedido. Verifique os dados e tente novamente.'; return false }
      finally { this.loading = false }
    },
    async fetchOrders() {
      const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false }).limit(200)
      this.orders = data || []; return this.orders
    },
    async updateStatus(id, status) {
      const { error } = await supabase.from('orders').update({ status }).eq('id', id)
      if (!error) { const o = this.orders.find(x => x.id === id); if (o) o.status = status }
      return !error
    }
  }
})
