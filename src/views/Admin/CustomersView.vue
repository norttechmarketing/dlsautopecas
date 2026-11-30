<template>
  <div>
    <div class="a-head"><div><h1>Clientes</h1><p>{{ list.length }} cliente(s) que já fizeram pedidos</p></div>
      <input v-model="q" class="a-in" style="width:260px" placeholder="Buscar nome, e-mail ou telefone"></div>
    <div class="a-card a-scroll">
      <table class="a-tbl">
        <thead><tr><th>Cliente</th><th>Contato</th><th>Cidade</th><th>Pedidos</th><th>Total comprado</th><th>Último pedido</th><th></th></tr></thead>
        <tbody>
          <tr v-for="c in list" :key="c.key">
            <td><b>{{ c.name }}</b><br><small class="mut">{{ c.doc }}</small></td>
            <td>{{ c.email }}<br><small class="mut">{{ c.phone }}</small></td>
            <td>{{ c.city }}</td><td>{{ c.orders }}</td><td><b>{{ brl(c.spent) }}</b></td><td>{{ dt(c.last) }}</td>
            <td><a v-if="c.wa" :href="c.wa" target="_blank" rel="noopener" class="a-btn sec sm">WhatsApp</a></td>
          </tr>
          <tr v-if="!list.length"><td colspan="7" class="a-empty">Nenhum cliente ainda.</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { admin, brl, dt } from '../../services/admin'
const orders = ref([]), q = ref('')
const PAID = ['pago', 'separando', 'enviado', 'entregue']
const customers = computed(() => {
  const m = new Map()
  for (const o of orders.value) {
    const c = o.customer || {}, key = String(c.email || c.phone || o.id).toLowerCase()
    const r = m.get(key) || { key, name: c.name, email: c.email, phone: c.phone, doc: c.doc || c.cpf, city: o.shipping_address ? `${o.shipping_address.city || ''}/${o.shipping_address.state || ''}` : '', orders: 0, spent: 0, last: o.created_at }
    r.orders++; if (PAID.includes(o.status)) r.spent += Number(o.total); if (o.created_at > r.last) r.last = o.created_at
    const d = String(c.phone || '').replace(/\D/g, ''); r.wa = d ? `https://wa.me/55${d}` : ''
    m.set(key, r)
  }
  return [...m.values()].sort((a, b) => b.last.localeCompare(a.last))
})
const list = computed(() => { const t = q.value.trim().toLowerCase(); return customers.value.filter(c => !t || [c.name, c.email, c.phone].join(' ').toLowerCase().includes(t)) })
onMounted(async () => { orders.value = await admin.orders() })
</script>
<style scoped>.mut{color:var(--a-ink2);font-size:.78rem}</style>
