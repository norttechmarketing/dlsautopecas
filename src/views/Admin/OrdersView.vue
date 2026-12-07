<template>
  <div>
    <div class="a-head"><div><h1>Pedidos</h1><p>{{ list.length }} pedido(s)</p></div>
      <div class="a-tools"><input v-model="q" class="a-in" style="width:240px" placeholder="Buscar por código, nome ou e-mail"><button class="a-btn sec" @click="load">Atualizar</button></div></div>

    <div class="tabs"><button v-for="t in tabs" :key="t.k" :class="{ on: status === t.k }" @click="status = t.k">{{ t.l }}<b>{{ count(t.k) }}</b></button></div>

    <div class="a-card a-scroll">
      <table class="a-tbl">
        <thead><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Itens</th><th>Pagamento</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          <tr v-for="o in list" :key="o.id" class="click" @click="sel = o">
            <td><b>#{{ o.code }}</b></td><td>{{ o.customer?.name }}<br><small class="mut">{{ o.customer?.phone }}</small></td><td>{{ dt(o.created_at) }}</td>
            <td>{{ o.items.reduce((s, i) => s + i.quantity, 0) }}</td><td>{{ PAY[o.payment_method] }}<br><small class="mut">{{ o.asaas_status || '' }}</small></td>
            <td><b>{{ brl(o.total) }}</b></td><td><span class="a-pill" :class="STATUS[o.status]?.c">{{ STATUS[o.status]?.l }}</span></td>
          </tr>
          <tr v-if="!list.length"><td colspan="7" class="a-empty">{{ loading ? 'Carregando...' : 'Nenhum pedido encontrado.' }}</td></tr>
        </tbody>
      </table>
    </div>

    <template v-if="sel">
      <div class="a-drawer-bg" @click="sel = null"></div>
      <aside class="a-drawer">
        <header><div><h2>Pedido #{{ sel.code }}</h2><small class="mut">{{ dt(sel.created_at) }}</small></div><button class="a-x" @click="sel = null">✕</button></header>
        <div class="body">
          <div class="a-card a-sec">
            <h3>Status</h3>
            <div class="flow"><button v-for="(s, k) in STATUS" :key="k" :class="['a-pill', s.c, { cur: sel.status === k }]" :disabled="saving" @click="setStatus(k)">{{ s.l }}</button></div>
            <small class="mut">Pagamento: {{ PAY[sel.payment_method] }}<template v-if="sel.asaas_status"> · Asaas: {{ sel.asaas_status }}</template><template v-if="sel.paid_at"> · pago em {{ dt(sel.paid_at) }}</template></small>
          </div>
          <div class="a-card a-sec">
            <h3>Itens</h3>
            <div v-for="(i, n) in sel.items" :key="n" class="it"><img v-if="i.image" :src="imgUrl(i.image)" class="a-thumb" alt=""><div><b>{{ i.name.replace(/^\[EXEMPLO\]\s*/, '') }}</b><small class="mut">SKU {{ i.sku }} · {{ i.quantity }} × {{ brl(i.price) }}</small></div><b>{{ brl(i.price * i.quantity) }}</b></div>
            <div class="tot"><span>Subtotal</span><span>{{ brl(sel.subtotal) }}</span></div>
            <div v-if="Number(sel.discount)" class="tot g"><span>Desconto</span><span>− {{ brl(sel.discount) }}</span></div>
            <div class="tot big"><span>Total</span><span>{{ brl(sel.total) }}</span></div>
          </div>
          <div class="a-card a-sec">
            <h3>Cliente</h3>
            <p><b>{{ sel.customer?.name }}</b><br>{{ sel.customer?.email }}<br>{{ sel.customer?.phone }}<br>CPF/CNPJ: {{ sel.customer?.doc || sel.customer?.cpf }}</p>
            <a v-if="wa(sel)" :href="wa(sel)" target="_blank" rel="noopener" class="a-btn sec sm" style="justify-self:start">Chamar no WhatsApp</a>
          </div>
          <div class="a-card a-sec">
            <h3>Entrega</h3>
            <p>{{ sel.shipping_address?.street }}, {{ sel.shipping_address?.number }}<template v-if="sel.shipping_address?.complement"> - {{ sel.shipping_address.complement }}</template><br>{{ sel.shipping_address?.district }} - {{ sel.shipping_address?.city }}/{{ sel.shipping_address?.state }}<br>CEP {{ sel.shipping_address?.cep }}</p>
          </div>
          <div class="a-card a-sec">
            <h3>Melhor Envio</h3>
            <p v-if="sel.shipping_service" class="mut">{{ sel.shipping_service.company }} {{ sel.shipping_service.name }} · frete pago {{ brl(sel.shipping) }} · {{ sel.shipping_service.days }} dia(s) úteis</p>
            <p v-else class="mut">{{ sel.shipping_note || 'Sem transportadora escolhida no checkout.' }}</p>
            <div class="a-f"><label>Chave da NF-e (44 dígitos, opcional)</label><input v-model="sel.invoice_key" class="a-in" inputmode="numeric" maxlength="54" placeholder="Sem NF: vai como declaração de conteúdo" @change="saveInv"></div>
            <p v-if="sel.me_cart_id" class="me-ok">✓ Nos envios pendentes do Melhor Envio<template v-if="sel.me_protocol"> · protocolo {{ sel.me_protocol }}</template></p>
            <p v-else-if="sel.me_error" class="me-err">{{ sel.me_error }}</p>
            <div class="me-act">
              <button class="a-btn" :class="sel.me_cart_id ? 'sec' : 'pri'" :disabled="meBusy || !sel.shipping_service" @click="sendME">{{ meBusy ? 'Enviando...' : sel.me_cart_id ? 'Enviar de novo' : 'Enviar ao Melhor Envio' }}</button>
              <a href="https://melhorenvio.com.br/painel/gerenciar/pendentes" target="_blank" rel="noopener" class="a-btn sec">Abrir envios pendentes</a>
            </div>
          </div>
        </div>
      </aside>
    </template>
    <div v-if="toast" class="a-toast" :class="{ err: toastErr }">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { admin, STATUS, PAY, brl, dt, imgUrl } from '../../services/admin'
const route = useRoute()
const all = ref([]), q = ref(''), status = ref(route.query.status || ''), sel = ref(null), loading = ref(true), saving = ref(false), toast = ref(''), toastErr = ref(false)
const tabs = [{ k: '', l: 'Todos' }, ...Object.entries(STATUS).map(([k, s]) => ({ k, l: s.l }))]
const count = k => k ? all.value.filter(o => o.status === k).length : all.value.length
const list = computed(() => {
  const t = q.value.trim().toLowerCase()
  return all.value.filter(o => (!status.value || o.status === status.value) && (!t || [o.code, o.customer?.name, o.customer?.email].join(' ').toLowerCase().includes(t)))
})
const wa = o => { const d = String(o.customer?.phone || '').replace(/\D/g, ''); return d ? `https://wa.me/55${d}?text=${encodeURIComponent(`Olá ${o.customer.name?.split(' ')[0] || ''}! Aqui é da DLS Auto Peças, sobre o seu pedido #${o.code}.`)}` : '' }
const flash = (m, e) => { toast.value = m; toastErr.value = !!e; setTimeout(() => (toast.value = ''), 2200) }
const setStatus = async k => {
  if (k === sel.value.status) return
  saving.value = true
  try { await admin.setOrderStatus(sel.value.id, k); sel.value.status = k; flash('Status atualizado') } catch { flash('Não foi possível atualizar', 1) }
  saving.value = false
}
const meBusy = ref(false)
const saveInv = async () => { try { await admin.saveOrderFields(sel.value.id, { invoice_key: String(sel.value.invoice_key || '').replace(/\D/g, '') || null }); flash('Chave da NF salva') } catch { flash('Não foi possível salvar a NF', 1) } }
const sendME = async () => {
  meBusy.value = true
  try {
    const r = await admin.sendToMelhorEnvio(sel.value.id, !!sel.value.me_cart_id)
    sel.value.me_cart_id = String(r.cart_id); sel.value.me_protocol = r.protocol || sel.value.me_protocol; sel.value.me_error = null
    flash(r.already ? 'Este pedido já está no Melhor Envio' : 'Enviado ao Melhor Envio')
  } catch (e) { sel.value.me_error = e.message; flash(e.message, 1) }
  meBusy.value = false
}
const load = async () => { loading.value = true; try { all.value = await admin.orders() } finally { loading.value = false } if (route.query.id) sel.value = all.value.find(o => String(o.id) === String(route.query.id)) || null }
onMounted(load)
</script>

<style scoped>
.tabs{display:flex;gap:6px;overflow-x:auto;margin-bottom:14px;padding-bottom:2px}
.tabs button{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:999px;border:1px solid var(--a-line);background:#fff;font-weight:700;font-size:.82rem;color:var(--a-ink2);cursor:pointer;white-space:nowrap}
.tabs button b{font-size:.72rem;background:var(--a-bg);padding:2px 7px;border-radius:999px}
.tabs button.on{background:var(--a-ink);color:#fff;border-color:var(--a-ink)}.tabs button.on b{background:rgba(255,255,255,.18)}
.mut{color:var(--a-ink2);font-size:.78rem}
.flow{display:flex;flex-wrap:wrap;gap:8px}.flow button{border:1px solid transparent;cursor:pointer;opacity:.55}.flow button.cur{opacity:1;border-color:currentColor;box-shadow:0 0 0 2px #fff,0 0 0 3px currentColor}.flow button:hover{opacity:1}
.it{display:grid;grid-template-columns:auto 1fr auto;gap:12px;align-items:center;padding-bottom:10px;border-bottom:1px solid var(--a-line)}.it small{display:block}
.tot{display:flex;justify-content:space-between;font-size:.9rem;color:var(--a-ink2)}.tot.g{color:var(--a-gd);font-weight:700}.tot.big{font-size:1.1rem;color:var(--a-ink);font-weight:800}
p{margin:0;line-height:1.6;font-size:.9rem}
.mut{color:var(--a-ink2);font-size:.85rem;margin:0 0 10px}.me-ok{color:var(--a-gd);font-weight:700;font-size:.88rem;margin:6px 0 10px}
.me-err{background:#fdecec;color:#b42318;padding:8px 10px;border-radius:10px;font-size:.84rem;margin:6px 0 10px}.me-act{display:flex;gap:8px;flex-wrap:wrap}
</style>
