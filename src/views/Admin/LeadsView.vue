<template>
  <div>
    <div class="a-head"><div><h1>Leads do jogo</h1><p>{{ leads.length }} jogador(es) · {{ plays.length }} partida(s) · {{ cps.length }} cupom(ns) gerado(s)</p></div>
      <div class="a-tools"><input v-model="q" class="a-in" style="width:240px" placeholder="Buscar nome ou WhatsApp"><button class="a-btn sec" :disabled="!list.length" @click="csv">Exportar CSV</button></div></div>

    <div class="k-row">
      <div class="a-card k"><small>Jogadores</small><b>{{ leads.length }}</b></div>
      <div class="a-card k"><small>Partidas hoje</small><b>{{ today }}</b></div>
      <div class="a-card k"><small>Cupons gerados</small><b>{{ cps.length }}</b></div>
      <div class="a-card k"><small>Cupons usados</small><b>{{ usedCps }}</b><em v-if="cps.length">{{ Math.round(usedCps / cps.length * 100) }}% de conversão</em></div>
    </div>

    <div class="a-card a-scroll">
      <table class="a-tbl">
        <thead><tr><th>Jogador</th><th>Partidas</th><th>Recorde</th><th>Última partida</th><th>Cupom</th><th></th></tr></thead>
        <tbody>
          <tr v-for="l in list" :key="l.phone">
            <td><b>{{ l.name }}</b><br><small class="mut">{{ fmtPhone(l.phone) }}</small></td>
            <td>{{ l.plays }}</td>
            <td><b>{{ l.best.toLocaleString('pt-BR') }} m</b></td>
            <td>{{ dt(l.last) }}</td>
            <td>
              <template v-if="l.cp"><code>{{ l.cp.code }}</code> · {{ Number(l.cp.percent) }}%<br>
                <span class="a-pill" :class="l.cp.used_at ? 'ok' : new Date(l.cp.expires_at) < new Date() ? 'done' : 'warn'">{{ l.cp.used_at ? 'Usado' : new Date(l.cp.expires_at) < new Date() ? 'Expirado' : 'Disponível' }}</span></template>
              <small v-else class="mut">—</small>
            </td>
            <td><a :href="wa(l)" target="_blank" rel="noopener" class="a-btn sec sm">WhatsApp</a></td>
          </tr>
          <tr v-if="!list.length"><td colspan="6" class="a-empty">{{ loading ? 'Carregando...' : 'Nenhum jogador ainda.' }}</td></tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { admin, dt } from '../../services/admin'
const plays = ref([]), cps = ref([]), q = ref(''), loading = ref(true)
const fmtPhone = p => { const d = String(p).replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : p }
const leads = computed(() => {
  const m = new Map()
  for (const p of plays.value) {
    const r = m.get(p.phone) || { phone: p.phone, name: p.name, plays: 0, best: 0, last: p.started_at }
    r.plays++; r.best = Math.max(r.best, p.distance || 0); if (p.started_at > r.last) { r.last = p.started_at; r.name = p.name }
    m.set(p.phone, r)
  }
  for (const c of cps.value) { const r = m.get(c.phone); if (r && (!r.cp || c.created_at > r.cp.created_at)) r.cp = c }
  return [...m.values()].sort((a, b) => b.last.localeCompare(a.last))
})
const list = computed(() => { const t = q.value.trim().toLowerCase(), d = t.replace(/\D/g, ''); return leads.value.filter(l => !t || l.name.toLowerCase().includes(t) || (d && l.phone.includes(d))) })
const today = computed(() => { const d = new Date().toDateString(); return plays.value.filter(p => new Date(p.started_at).toDateString() === d).length })
const usedCps = computed(() => cps.value.filter(c => c.used_at).length)
const wa = l => { const d = String(l.phone).replace(/\D/g, ''); const n = d.startsWith('55') ? d : '55' + d
  const msg = l.cp && !l.cp.used_at ? `Olá, ${l.name.split(' ')[0]}! Aqui é da DLS Auto Peças. Seu cupom ${l.cp.code} de ${Number(l.cp.percent)}% OFF do DLS Hill Climb está te esperando. Precisa de ajuda para encontrar a peça?` : `Olá, ${l.name.split(' ')[0]}! Aqui é da DLS Auto Peças. Vi que você jogou o DLS Hill Climb. Posso te ajudar a encontrar alguma peça?`
  return `https://wa.me/${n}?text=${encodeURIComponent(msg)}` }
function csv() {
  const rows = [['Nome', 'WhatsApp', 'Partidas', 'Recorde (m)', 'Última partida', 'Cupom', '%', 'Status']]
  for (const l of list.value) rows.push([l.name, fmtPhone(l.phone), l.plays, l.best, new Date(l.last).toLocaleString('pt-BR'), l.cp?.code || '', l.cp ? Number(l.cp.percent) : '', l.cp ? (l.cp.used_at ? 'Usado' : 'Disponível') : ''])
  const b = new Blob(['﻿' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `leads-jogo-dls-${new Date().toISOString().slice(0, 10)}.csv`; a.click(); URL.revokeObjectURL(a.href)
}
onMounted(async () => { try { [plays.value, cps.value] = await Promise.all([admin.plays(), admin.coupons()]) } catch {} loading.value = false })
</script>

<style scoped>
.k-row{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:14px}
.k{padding:16px 18px;display:flex;flex-direction:column;gap:4px}.k small{color:var(--a-ink2);font-size:.78rem;font-weight:700}.k b{font-size:1.6rem}.k em{font-style:normal;font-size:.76rem;color:var(--a-gd)}
.mut{color:var(--a-ink2);font-size:.78rem}code{font-weight:800}
@media (max-width:800px){.k-row{grid-template-columns:repeat(2,1fr)}}
</style>
