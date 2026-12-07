import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'
import { useCartStore } from './cartStore'

export const useOrderStore = defineStore('order', {
  state: () => ({ loading: false, error: null, lastOrder: null, payment: null, payError: null, orders: [] }),
  actions: {
    // orderData: { customer: {name,email,phone,cpf}, address: {...}, items: [{product_id, quantity}], payment_method }
    async createOrder(orderData) {
      this.loading = true; this.error = null
      try {
        const cartItems = useCartStore().items
        const items = (orderData.items || []).map(i => { const c = cartItems.find(x => x.id === (i.product_id ?? i.id)); return { product_id: i.product_id ?? i.product ?? i.id, slug: c?.slug || i.slug || null, quantity: i.quantity } })
        const { data, error } = await supabase.rpc('create_order', {
          p_customer: orderData.customer || { name: orderData.full_name || orderData.name, email: orderData.email, phone: orderData.phone, cpf: orderData.cpf },
          p_address: orderData.address || orderData.shipping_address || {},
          p_items: items,
          p_payment: orderData.payment_method || 'pix',
          ...(orderData.coupon ? { p_coupon: orderData.coupon } : {}),
          ...(orderData.quote_id && orderData.service ? { p_quote_id: orderData.quote_id, p_service: String(orderData.service) } : {})
        })
        if (error) throw error
        this.lastOrder = { id: data[0].order_id, code: data[0].order_code, total: Number(data[0].order_total) }
        useCartStore().clearCart()
        await this.fetchPayment(this.lastOrder.code, orderData.installments)
        return true
      } catch (e) { console.error('create_order', e); const m = e?.message || ''; this.error = /Estoque|incompletos|indisponível|Carrinho/.test(m) ? m : /fetch|network|abort|timeout/i.test(m) ? 'Sem conexão com o servidor. Confira sua internet e toque em Confirmar pedido de novo.' : 'Erro ao processar o pedido: ' + (m || 'tente novamente.'); return false }
      finally { this.loading = false }
    },
    // gera/recupera a cobrança no Asaas (PIX, cartão ou boleto)
    async fetchPayment(code, installments = 1) {
      this.payment = null; this.payError = null
      try {
        const { data, error } = await supabase.functions.invoke('asaas-checkout', { body: { code, installments } })
        if (error || data?.error) throw new Error(data?.error || error.message)
        this.payment = data
      } catch (e) { this.payError = 'Não foi possível gerar o pagamento agora. Nossa equipe entrará em contato.'; console.error(e) }
    },
    // checkout transparente: dados do cartão vão direto para a função do servidor -> Asaas (nada é salvo no navegador)
    async payCard(code, card, installments, holderDoc) {
      try {
        const { data, error } = await supabase.functions.invoke('asaas-checkout', { body: { code, card, installments, holderDoc } })
        if (error) { let m = ''; try { m = (await error.context.json()).error } catch {} ; throw new Error(m || 'Pagamento não autorizado. Confira os dados ou use outro cartão.') }
        if (data?.error) throw new Error(data.error)
        this.payment = { ...this.payment, ...data }
        return { ok: true, data }
      } catch (e) { return { ok: false, error: e.message } }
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
