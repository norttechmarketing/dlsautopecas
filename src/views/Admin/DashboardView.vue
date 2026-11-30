<template>
  <div>
    <div class="a-head"><div><h1>Visão geral</h1><p>Resumo da loja nos últimos {{ days }} dias</p></div>
      <div class="a-tools"><select v-model.number="days" class="a-sel" style="width:auto"><option :value="7">7 dias</option><option :value="30">30 dias</option><option :value="90">90 dias</option></select></div></div>

    <div class="kpis">
      <div v-for="k in kpis" :key="k.l" class="a-card kpi"><small>{{ k.l }}</small><strong>{{ k.v }}</strong><span>{{ k.d }}</span></div>
    </div>

    <div class="cols">
      <section class="a-card">
        <div class="c-h"><h2>Faturamento por dia</h2><small>Pedidos pagos, enviados e entregues</small></div>
        <div class="chart" v-if="series.length">
          <div v-for="d in series" :key="d.k" class="bar" :title="`${d.l}: ${brl(d.v)}`"><i :style="`height:${max ? (d.v / max) * 100 : 0}%`"></i><span>{{ d.s }}</span></div>
        </div>
      </section>
      <section class="a-card">
        <div class="c-h"><h2>Atenção</h2></div>
        <ul class="alerts">
          <li v-if="toShip"><b>{{ toShip }}</b> pedido(s) pago(s) para separar e enviar <RouterLink to="/admin/pedidos?status=pago">Ver</RouterLink></li>
          <li v-if="waiting"><b>{{ waiting }}</b> pedido(s) aguardando pagamento <RouterLink to="/admin/pedidos?status=aguardando_pagamento">Ver</RouterLink></li>
          <li v-for="p in lowStock" :key="p.id">Estoque baixo: <b>{{ p.name.replace(/^\[EXEMPLO\]\s*/, '') }}</b> ({{ p.stock }} un.)</li>
          <li v-if="!toShip && !waiting && !lowStock.length" class="muted">Tudo em dia.</li>
        </ul>
      </section>
    </div>

    <section class="a-card" style="margin-top:18px">
      <div class="c-h"><h2>Últimos pedidos</h2><RouterLink to="/admin/pedidos" class="a-btn sec sm">Ver todos</RouterLink></div>
      <div class="a-scroll"><table class="a-tbl">
        <thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Pagamento</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          <tr v-for="o in orders.slice(0, 8)" :key="o.id" class="click" @click="$router.push('/admin/pedidos?id=' + o.id)"><td><b>#{{ o.code }}</b></td><td>{{ o.customer?.name }}</td><td>{{ dt(o.created_at) }}</td><td>{{ PAY[o.payment_method] }}</td><td><b>{{ brl(o.total) }}</b></td><td><span class="a-pill" :class="STATUS[o.status]?.c">{{ STATUS[o.status]?.l }}</span></td></tr>
          <tr v-if="!orders.length"><td colspan="6" class="a-empty">Nenhum pedido ainda.</td></tr>
        </tbody>
      </table></div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { admin, STATUS, PAY, brl, dt } from '../../services/admin'
const emit = defineEmits(['pending'])
const days = ref(30), orders = ref([]), products = ref([])
const PAID = ['pago', 'separando', 'enviado', 'entregue']
const since = computed(() => Date.now() - days.value * 864e5)
const inRange = computed(() => orders.value.filter(o => new Date(o.created_at).getTime() >= since.value))
const paid = computed(() => inRange.value.filter(o => PAID.includes(o.status)))
const revenue = computed(() => paid.value.reduce((s, o) => s + Number(o.total), 0))
const toShip = computed(() => orders.value.filter(o => o.status === 'pago').length)
const waiting = computed(() => orders.value.filter(o => o.status === 'aguardando_pagamento').length)
const lowStock = computed(() => products.value.filter(p => p.active && p.stock <= 2).slice(0, 5))
const kpis = computed(() => [
  { l: 'Faturamento', v: brl(revenue.value), d: `${paid.value.length} pedido(s) pago(s)` },
  { l: 'Ticket médio', v: brl(paid.value.length ? revenue.value / paid.value.length : 0), d: 'por pedido pago' },
  { l: 'Pedidos', v: inRange.value.length, d: `${inRange.value.filter(o => o.status === 'cancelado').length} cancelado(s)` },
  { l: 'Conversão de pagamento', v: (inRange.value.length ? Math.round(paid.value.length / inRange.value.length * 100) : 0) + '%', d: 'pedidos que foram pagos' },
  { l: 'Produtos ativos', v: products.value.filter(p => p.active).length, d: `${products.value.filter(p => p.active && p.stock < 1).length} esgotado(s)` }
])
const series = computed(() => {
  const n = Math.min(days.value, 30), out = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5), k = d.toISOString().slice(0, 10)
    out.push({ k, l: d.toLocaleDateString('pt-BR'), s: d.getDate(), v: paid.value.filter(o => o.created_at.slice(0, 10) === k).reduce((s, o) => s + Number(o.total), 0) })
  }
  return out
})
const max = computed(() => Math.max(...series.value.map(s => s.v), 0))
onMounted(async () => { [orders.value, products.value] = await Promise.all([admin.orders(), admin.products()]); emit('pending', toShip.value) })
</script>

<style scoped>
.kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:14px;margin-bottom:18px}
.kpi{padding:18px;display:grid;gap:4px}.kpi small{font-size:.76rem;font-weight:700;color:var(--a-ink2);text-transform:uppercase;letter-spacing:.05em}.kpi strong{font-size:1.55rem;font-weight:800;letter-spacing:-.02em}.kpi span{font-size:.8rem;color:var(--a-ink2)}
.cols{display:grid;grid-template-columns:1.6fr 1fr;gap:18px}
.c-h{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--a-line)}.c-h h2{font-size:1rem;font-weight:800}.c-h small{color:var(--a-ink2)}
.chart{display:flex;align-items:flex-end;gap:4px;height:200px;padding:18px}
.bar{flex:1;height:100%;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px}
.bar i{display:block;width:100%;min-height:2px;border-radius:5px 5px 2px 2px;background:linear-gradient(180deg,#2ee88a,var(--a-g));transition:height .6s cubic-bezier(.16,1,.3,1)}
.bar span{font-size:.62rem;color:var(--a-ink2)}
.alerts{list-style:none;margin:0;padding:8px 18px 16px;display:grid}.alerts li{padding:11px 0;border-bottom:1px solid var(--a-line);font-size:.88rem;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}.alerts li:last-child{border:0}.alerts a{margin-left:auto;color:var(--a-gd);font-weight:700;text-decoration:none}.muted{color:var(--a-ink2)}
@media (max-width:1200px){.kpis{grid-template-columns:repeat(3,1fr)}}
@media (max-width:800px){.kpis{grid-template-columns:repeat(2,1fr)}.cols{grid-template-columns:1fr}}
</style>
