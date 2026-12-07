<template>
  <div class="wrap co">
    <!-- Pedido concluído -->
    <section v-if="done" class="done box">
      <div class="ok-ic">✓</div>
      <h1>Pedido recebido!</h1>
      <p>Número do pedido: <b>#{{ done.code }}</b></p>
      <p class="muted">Guarde este número. {{ payText }}</p>
      <div class="done-tot">Total: <strong>{{ brl(done.total) }}</strong></div>

      <!-- Pagamento Asaas -->
      <div v-if="payInfo" class="payx">
        <template v-if="payInfo.type === 'PIX'">
          <h2>Pague com PIX</h2>
          <p class="muted">Abra o app do seu banco e escaneie o QR Code, ou use o PIX copia e cola.</p>
          <img v-if="payInfo.qr" :src="'data:image/png;base64,' + payInfo.qr" alt="QR Code PIX" class="qr" width="220" height="220">
          <div class="copy"><input :value="payInfo.copy" readonly aria-label="PIX copia e cola"><button class="btn btn-primary" type="button" @click="copyPix">{{ copied ? 'Copiado!' : 'Copiar' }}</button></div>
          <p class="muted small">A confirmação é automática assim que o pagamento cair.</p>
        </template>
        <template v-else-if="payInfo.type === 'CREDIT_CARD'">
          <CardPayment :code="done.code" :total="done.total" :max-inst="payInfo.maxInstallments || 1" :inst="parc" :doc="f.doc" />
        </template>
        <template v-else-if="payInfo.type === 'BOLETO'">
          <h2>Boleto bancário</h2>
          <p class="muted">Vencimento em {{ new Date(payInfo.dueDate + 'T12:00').toLocaleDateString('pt-BR') }}.</p>
          <div v-if="payInfo.line" class="copy"><input :value="payInfo.line" readonly aria-label="Linha digitável"><button class="btn btn-primary" type="button" @click="copyLine">{{ copied ? 'Copiado!' : 'Copiar' }}</button></div>
          <a :href="payInfo.boletoUrl || payInfo.invoiceUrl" target="_blank" rel="noopener" class="btn btn-buy big">Abrir boleto</a>
        </template>
      </div>
      <p v-else-if="orders.payError" class="err">{{ orders.payError }}</p>
      <div class="done-act">
        <a v-if="doneWa" :href="doneWa" target="_blank" rel="noopener" class="btn btn-wa">Enviar comprovante no WhatsApp</a>
        <RouterLink to="/catalogo" class="btn btn-ghost">Continuar comprando</RouterLink>
      </div>
    </section>

    <template v-else>
      <ol class="steps"><li class="on">Carrinho</li><li class="on">Dados e entrega</li><li>Confirmação</li></ol>
      <div class="co-grid">
        <form class="co-form" @submit.prevent="submit" novalidate>
          <section class="box blk">
            <h2><span>1</span>Seus dados</h2>
            <div class="g2">
              <div class="field full"><label for="nm">Nome completo</label><input id="nm" v-model.trim="f.name" autocomplete="name" required></div>
              <div class="field"><label for="em">E-mail</label><input id="em" v-model.trim="f.email" type="email" autocomplete="email" required></div>
              <div class="field"><label for="ph">Celular / WhatsApp</label><input id="ph" v-model="f.phone" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" @input="f.phone = maskPhone(f.phone)" required></div>
              <div class="field full"><label for="doc">CPF ou CNPJ</label><input id="doc" v-model="f.doc" inputmode="numeric" @input="f.doc = maskDoc(f.doc)" required><small>Usado para a emissão da nota fiscal.</small></div>
            </div>
          </section>

          <section class="box blk">
            <h2><span>2</span>Endereço de entrega</h2>
            <div class="g2">
              <div class="field"><label for="cep">CEP</label><input id="cep" v-model="a.cep" inputmode="numeric" maxlength="9" autocomplete="postal-code" @input="onCep" required><small v-if="cepMsg">{{ cepMsg }}</small></div>
              <div class="field"><label for="uf">Estado</label><input id="uf" v-model="a.state" maxlength="2" required></div>
              <div class="field full"><label for="st">Rua</label><input id="st" v-model="a.street" autocomplete="address-line1" required></div>
              <div class="field"><label for="nu">Número</label><input id="nu" ref="numEl" v-model="a.number" required></div>
              <div class="field"><label for="cp">Complemento</label><input id="cp" v-model="a.complement"></div>
              <div class="field"><label for="nb">Bairro</label><input id="nb" v-model="a.district" required></div>
              <div class="field"><label for="ct">Cidade</label><input id="ct" v-model="a.city" required></div>
            </div>
            <div v-if="meBusy || meOpts.length || meMsg" class="me-box">
              <h3>Opções de entrega</h3>
              <p v-if="meBusy" class="me-wait"><span class="spin-g"></span>Calculando o frete para o seu CEP...</p>
              <template v-else>
                <label v-for="o in meOpts" :key="o.id" class="me-opt" :class="{ on: meSel === o.id }">
                  <input v-model="meSel" type="radio" name="me" :value="o.id">
                  <img v-if="o.logo" :src="o.logo" :alt="o.company" loading="lazy">
                  <span class="me-n"><b>{{ o.company }} {{ o.name }}</b><small>Chega em até {{ o.days }} dia{{ o.days > 1 ? 's' : '' }} úte{{ o.days > 1 ? 'is' : 'il' }}</small></span>
                  <strong>{{ meFree && o.id === meOpts[0].id ? 'Grátis' : brl(o.price) }}</strong>
                </label>
                <p v-if="meMsg" class="me-msg">{{ meMsg }}</p>
              </template>
            </div>
          </section>

          <section class="box blk">
            <h2><span>3</span>Pagamento</h2>
            <div class="pays">
              <label v-for="m in methods" :key="m.k" class="pay" :class="{ on: pay === m.k }">
                <input type="radio" name="pay" :value="m.k" v-model="pay">
                <span class="pay-ic" v-html="m.i"></span>
                <span><b>{{ m.t }}</b><small>{{ m.d }}</small></span>
                <strong>{{ brl((m.k === 'pix' || m.k === 'deposito' ? pix(cart.cartTotal) : cart.cartTotal) - cpDisc + shipVal) }}</strong>
              </label>
            </div>
            <div v-if="pay === 'cartao'" class="field inst"><label for="inst">Parcelamento</label>
              <select id="inst" v-model.number="parc"><option v-for="n in maxParc" :key="n" :value="n">{{ n }}x de {{ brl(Math.round((cart.cartTotal - cpDisc + shipVal) / n * 100) / 100) }} sem juros</option></select></div>
          </section>

          <p v-if="err" class="err" role="alert">{{ err }}</p>
          <button class="btn btn-buy big" :disabled="orders.loading">{{ orders.loading ? 'Enviando pedido...' : 'Confirmar pedido' }}</button>
          <p class="legal">Ao confirmar, você concorda com as condições de venda. Estados sem tabela de frete: nossa equipe informa o valor antes do envio.</p>
        </form>

        <aside class="box co-sum">
          <h2>Seu pedido</h2>
          <ul><li v-for="it in cart.items" :key="it.id"><span class="q">{{ it.quantity }}×</span><span class="n">{{ it.name }}</span><span>{{ brl(it.price * it.quantity) }}</span></li></ul>
          <div class="row"><span>Subtotal</span><span>{{ brl(cart.cartTotal) }}</span></div>
          <div v-if="disc" class="row g"><span>Desconto {{ pay === 'pix' ? 'PIX' : 'depósito' }}</span><span>− {{ brl(disc) }}</span></div>
          <div v-if="cpPct" class="row g"><span>Cupom {{ cpCode }} ({{ cpPct }}%)</span><span>− {{ brl(cpDisc) }}</span></div>
          <div class="row"><span>Frete<small v-if="meOpt" class="ship-d">{{ meOpt.company }} {{ meOpt.name }} · {{ meOpt.days }} dia(s) úteis</small><small v-else-if="ship?.days" class="ship-d">{{ ship.days }}</small></span><span :class="{ 'ship-free': (meOpt && shipVal === 0) || ship?.free }">{{ meBusy || shipBusy ? 'Calculando...' : meOpt ? (shipVal === 0 ? 'Grátis' : brl(shipVal)) : !a.state || a.state.length < 2 ? 'Informe o CEP' : ship ? (ship.free ? 'Grátis' : brl(shipVal)) : 'A combinar' }}</span></div>
          <p v-if="freeMin && freeMin > cart.cartTotal" class="ship-hint">🚚 Faltam <b>{{ brl(freeMin - cart.cartTotal) }}</b> para ganhar <b>frete grátis</b></p>
          <div class="tot"><span>Total</span><strong>{{ brl(cart.cartTotal - disc - cpDisc + shipVal) }}</strong></div>
          <div class="cpn">
            <template v-if="cpPct"><span class="cpn-ok">✓ Cupom {{ cpCode }} aplicado</span><button type="button" @click="removeCp">Remover</button></template>
            <template v-else>
              <input v-model="cpInput" placeholder="Cupom de desconto" aria-label="Cupom de desconto" @keydown.enter.prevent="applyCp">
              <button type="button" :disabled="cpBusy || !cpInput" @click="applyCp">{{ cpBusy ? '...' : 'Aplicar' }}</button>
            </template>
            <small v-if="cpMsg" class="cpn-msg">{{ cpMsg }}</small>
            <RouterLink v-if="!cpPct" to="/jogo" class="cpn-game">🎮 Ainda não tem cupom? Jogue e ganhe até 10% OFF</RouterLink>
          </div>
          <p class="safe">🔒 Seus dados são protegidos e usados só para este pedido.</p>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup>
import { checkCoupon, quoteShipping, shippingInfo, quoteMelhorEnvio } from '../../services/supabase'
import { getSavedCoupon, saveCoupon } from '../../lib/coupon'
import CardPayment from '../../components/checkout/CardPayment.vue'
import { reactive, ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../../stores/cartStore'
import { useOrderStore } from '../../stores/orderStore'
import { useAuthStore } from '../../stores/authStore'
import { STORE, brl, pix, waLink, installments } from '../../lib/store'

const router = useRouter(), cart = useCartStore(), orders = useOrderStore(), auth = useAuthStore()
const f = reactive({ name: '', email: '', phone: '', doc: '' })
const a = reactive({ cep: '', street: '', number: '', complement: '', district: '', city: '', state: '' })
const pay = ref('pix'), err = ref(''), cepMsg = ref(''), done = ref(null), numEl = ref(null)
const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">${d}</svg>`
const methods = [
  { k: 'pix', t: 'PIX', d: `${Math.round(STORE.pixDiscount * 100)}% de desconto · aprovação imediata`, i: I('<path d="M12 3 3 12l9 9 9-9z"/><path d="m8 12 4-4 4 4-4 4z"/>') },
  { k: 'deposito', t: 'Depósito bancário', d: `${Math.round(STORE.pixDiscount * 100)}% de desconto`, i: I('<path d="M3 10 12 4l9 6M5 10v8M19 10v8M9 10v8M15 10v8M3 20h18"/>') },
  { k: 'cartao', t: 'Cartão de crédito', d: 'Pagamento seguro pelo Asaas', i: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>') },
  { k: 'boleto', t: 'Boleto', d: 'Vencimento em 3 dias úteis', i: I('<path d="M4 5v14M7 5v14M10 5v14M14 5v14M16 5v14M20 5v14"/>') }
]
const disc = computed(() => (pay.value === 'pix' || pay.value === 'deposito') ? Math.round((cart.cartTotal - pix(cart.cartTotal)) * 100) / 100 : 0)
const parc = ref(1)
const maxParc = computed(() => installments(cart.cartTotal - cpDisc.value + shipVal.value).n)
// frete pelo estado (o servidor recalcula ao criar o pedido)
const ship = ref(null), shipBusy = ref(false), freeMin = ref(0)
// Melhor Envio: opções reais por CEP; se falhar, usa a tabela por estado
const meOpts = ref([]), meSel = ref(''), meQuote = ref(null), meBusy = ref(false), meMsg = ref('')
const meOpt = computed(() => meOpts.value.find(o => o.id === meSel.value) || null)
const meFree = computed(() => freeMin.value > 0 && cart.cartTotal >= freeMin.value)
const shipVal = computed(() => meOpt.value ? (meFree.value && meOpt.value.id === meOpts.value[0]?.id ? 0 : Number(meOpt.value.price)) : ship.value?.price != null ? Number(ship.value.price) : 0)
let meT
watch(() => [String(a.cep || '').replace(/\D/g, ''), cart.items.map(i => i.slug + ':' + i.quantity).join(',')], ([cep]) => {
  clearTimeout(meT)
  if (cep.length !== 8 || !cart.items.length) { meOpts.value = []; meSel.value = ''; meQuote.value = null; meMsg.value = ''; return }
  meT = setTimeout(async () => {
    meBusy.value = true; meMsg.value = ''
    const r = await quoteMelhorEnvio(cep, cart.items.map(i => ({ slug: i.slug, quantity: i.quantity })))
    meBusy.value = false
    if (r?.options?.length) { meOpts.value = r.options; meQuote.value = r.quote_id; if (!r.options.some(o => o.id === meSel.value)) meSel.value = r.options[0].id }
    else { meOpts.value = []; meSel.value = ''; meQuote.value = null; meMsg.value = r?.error === 'Nenhuma transportadora atende este CEP' ? 'Nenhuma transportadora atende este CEP. Nossa equipe vai combinar a entrega com você.' : '' }
  }, 300)
})
let shipT
watch(() => [a.state, cart.cartTotal], () => {
  clearTimeout(shipT); const uf = String(a.state || '').trim().toUpperCase()
  if (uf.length !== 2) { ship.value = null; return }
  shipT = setTimeout(async () => { shipBusy.value = true; ship.value = await quoteShipping(uf, cart.cartTotal); shipBusy.value = false }, 250)
})
shippingInfo().then(v => (freeMin.value = Number(v.free_min) || 0))
// cupom (validado de novo no servidor ao criar o pedido)
const cpInput = ref(''), cpCode = ref(''), cpPct = ref(0), cpBusy = ref(false), cpMsg = ref('')
const cpDisc = computed(() => cpPct.value ? Math.round(cart.cartTotal * cpPct.value) / 100 : 0)
async function applyCp(code) {
  const c = String(typeof code === 'string' ? code : cpInput.value).trim().toUpperCase(); if (!c) return
  cpBusy.value = true; cpMsg.value = ''
  try { const p = await checkCoupon(c); if (p) { cpCode.value = c; cpPct.value = p; saveCoupon({ code: c, percent: p }) } else { cpMsg.value = 'Cupom inválido, expirado ou já utilizado.'; if (code) saveCoupon(null) } }
  catch { cpMsg.value = 'Não foi possível validar o cupom agora.' }
  cpBusy.value = false
}
const removeCp = () => { cpCode.value = ''; cpPct.value = 0; cpInput.value = ''; saveCoupon(null) }
onMounted(() => { const s = getSavedCoupon(); if (s?.code) applyCp(s.code) })
const payText = computed(() => ({ pix: 'O frete é combinado à parte com nossa equipe.', deposito: 'Nossa equipe envia os dados bancários e o valor do frete.', cartao: 'O frete é combinado à parte com nossa equipe.', boleto: 'O frete é combinado à parte com nossa equipe.' })[pay.value])
const payInfo = computed(() => orders.payment)
const copied = ref(false)
const copyTxt = t => { navigator.clipboard?.writeText(t); copied.value = true; setTimeout(() => (copied.value = false), 2000) }
const copyPix = () => copyTxt(payInfo.value.copy)
const copyLine = () => copyTxt(payInfo.value.line)
const doneWa = computed(() => done.value && waLink(`Olá! Fiz o pedido #${done.value.code} no site (${brl(done.value.total)}).`))
const maskPhone = v => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2')
const maskDoc = v => { const d = v.replace(/\D/g, '').slice(0, 14); return d.length <= 11 ? d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2') : d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2') }
const onCep = async () => {
  a.cep = a.cep.replace(/\D/g, '').slice(0, 8).replace(/^(\d{5})(\d)/, '$1-$2'); cepMsg.value = ''
  if (a.cep.length !== 9) return
  cepMsg.value = 'Buscando endereço...'
  try {
    const r = await fetch(`https://viacep.com.br/ws/${a.cep.replace('-', '')}/json/`).then(r => r.json())
    if (r.erro) { cepMsg.value = 'CEP não encontrado. Preencha o endereço manualmente.'; return }
    Object.assign(a, { street: r.logradouro || a.street, district: r.bairro || a.district, city: r.localidade, state: r.uf }); cepMsg.value = ''; numEl.value?.focus()
  } catch { cepMsg.value = 'Não foi possível buscar o CEP. Preencha manualmente.' }
}
const valid = () => {
  const dg = f.doc.replace(/\D/g, '').length
  if (!f.name || !/^\S+@\S+\.\S+$/.test(f.email) || f.phone.replace(/\D/g, '').length < 10) return 'Confira nome, e-mail e celular.'
  if (dg !== 11 && dg !== 14) return 'Informe um CPF ou CNPJ válido.'
  if (a.cep.length !== 9 || !a.street || !a.number || !a.district || !a.city || a.state.length !== 2) return 'Complete o endereço de entrega.'
  return ''
}
const submit = async () => {
  err.value = valid(); if (err.value) return
  const ok = await orders.createOrder({ customer: { name: f.name, email: f.email, phone: f.phone, doc: f.doc }, address: { ...a }, items: cart.items.map(i => ({ product_id: i.id, quantity: i.quantity })), payment_method: pay.value, installments: pay.value === 'cartao' ? parc.value : 1, coupon: cpPct.value ? cpCode.value : null, quote_id: meOpt.value ? meQuote.value : null, service: meOpt.value ? meOpt.value.id : null })
  if (ok) { done.value = orders.lastOrder; scrollTo({ top: 0, behavior: 'smooth' }) } else err.value = orders.error
}
onMounted(() => { if (!cart.items.length) router.replace('/carrinho'); if (auth.user) { f.name = auth.user.full_name || ''; f.email = auth.user.email || '' } })
</script>

<style scoped>
.co{padding:26px 20px 70px}
.steps{display:flex;gap:10px;list-style:none;margin-bottom:22px;counter-reset:s}
.steps li{flex:1;padding:10px 14px;border-radius:12px;background:var(--card);border:1px solid var(--line);color:var(--ink-2);font-weight:700;font-size:.85rem;counter-increment:s}
.steps li::before{content:counter(s) ". "}.steps li.on{border-color:var(--g);color:var(--g-d);background:var(--g-bg)}
.co-grid{display:grid;grid-template-columns:1fr 380px;gap:24px;align-items:start}
.co-form{display:grid;gap:16px}
.blk{padding:22px}
.blk h2{display:flex;align-items:center;gap:10px;font-size:1.1rem;font-weight:800;color:var(--ink);margin-bottom:16px}
.blk h2 span{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--g);color:#fff;font-size:.85rem}
.g2{display:grid;grid-template-columns:1fr 1fr;gap:14px}.full{grid-column:1/-1}
.pays{display:grid;gap:10px}
.pay{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:14px;padding:14px 16px;border:1.5px solid var(--line);border-radius:14px;cursor:pointer;transition:border-color .2s,background .2s}
.pay input{position:absolute;opacity:0}
.pay.on{border-color:var(--g);background:var(--g-bg)}
.pay-ic{display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:var(--card);color:var(--g-d);border:1px solid var(--line)}
.pay-ic :deep(svg){width:22px;height:22px}
.pay b{display:block;color:var(--ink)}.pay small{color:var(--ink-2);font-size:.8rem}.pay strong{color:var(--ink)}
.err{padding:12px 16px;border-radius:12px;background:#fde8e8;color:#9b1c1c;font-weight:600}
.big{height:56px;font-size:1.05rem;width:100%}
.legal{font-size:.8rem;color:var(--ink-2);text-align:center}
.co-sum{position:sticky;top:120px;padding:22px;display:flex;flex-direction:column;gap:10px}
.co-sum h2{font-size:1.1rem;font-weight:800;color:var(--ink)}
.co-sum ul{list-style:none;display:grid;gap:10px;max-height:300px;overflow:auto;padding-bottom:10px;border-bottom:1px solid var(--line)}
.co-sum li{display:grid;grid-template-columns:auto 1fr auto;gap:8px;font-size:.88rem;color:var(--ink)}
.co-sum .q{color:var(--g-d);font-weight:800}.co-sum .n{color:var(--ink-2)}
.row{display:flex;justify-content:space-between;color:var(--ink-2);font-size:.92rem}.row.g{color:var(--g-d);font-weight:700}
.tot{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;color:var(--ink)}.tot strong{font-size:1.6rem;font-weight:800}
.safe{font-size:.8rem;color:var(--ink-2)}
.done{max-width:620px;margin:30px auto;padding:44px 34px;text-align:center}
.ok-ic{width:76px;height:76px;margin:0 auto 18px;border-radius:50%;display:grid;place-items:center;background:var(--g);color:#fff;font-size:2.2rem;font-weight:900;animation:pop .6s var(--ease)}
@keyframes pop{from{transform:scale(.4);opacity:0}}
.done h1{font-size:1.9rem;font-weight:800;color:var(--ink)}.done p{color:var(--ink);margin-top:8px}.muted{color:var(--ink-2)!important}
.done-tot{margin:18px 0;color:var(--ink-2)}.done-tot strong{color:var(--ink);font-size:1.4rem}
.done-act{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
@media (max-width:900px){.co-grid{grid-template-columns:1fr}.co-sum{position:static;order:-1}.g2{grid-template-columns:1fr}.steps li{font-size:.72rem;padding:8px}}
.payx{margin:22px auto 6px;padding:22px;border:1px solid var(--line);border-radius:18px;max-width:460px;display:grid;gap:12px;justify-items:center}
.payx h2{font-size:1.25rem;font-weight:800;color:var(--ink)}
.qr{border-radius:12px;border:1px solid var(--line);padding:8px;background:#fff}
.copy{display:flex;gap:8px;width:100%}.copy input{flex:1;min-width:0;height:46px;border:1.5px solid var(--line);border-radius:12px;padding:0 12px;font:500 .8rem monospace;color:var(--ink);background:var(--card)}
.small{font-size:.8rem}
.inst{margin-top:14px;display:flex;flex-direction:column;gap:6px}
.cpn{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px;padding-top:14px;border-top:1px dashed var(--line)}
.cpn input{flex:1;min-width:0;height:42px;border:1.5px solid var(--line);border-radius:10px;padding:0 12px;font:inherit;text-transform:uppercase}
.cpn input:focus{outline:none;border-color:var(--g)}
.cpn button{height:42px;padding:0 14px;border-radius:10px;border:0;background:#0b1a12;color:#fff;font-weight:800;cursor:pointer}.cpn button:disabled{opacity:.5}
.cpn-ok{flex:1;align-self:center;color:var(--g-d);font-weight:800;font-size:.88rem}
.cpn-msg{width:100%;color:#b42318;font-size:.8rem}
.cpn-game{width:100%;font-size:.8rem;font-weight:700;color:var(--g-d);text-decoration:none}.cpn-game:hover{text-decoration:underline}
.ship-d{display:block;font-size:.74rem;color:var(--ink-2);font-weight:500}.ship-free{color:var(--g-d);font-weight:800}
.ship-hint{margin:8px 0 0;padding:8px 10px;border-radius:10px;background:var(--g-bg);font-size:.8rem}
.me-box{margin-top:18px;padding-top:16px;border-top:1px dashed var(--line)}
.me-box h3{font-size:.95rem;font-weight:800;margin-bottom:10px}
.me-opt{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1.5px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer;transition:border-color .2s,background .2s}
.me-opt.on{border-color:var(--g);background:var(--g-bg)}.me-opt input{accent-color:var(--g)}
.me-opt img{width:54px;height:24px;object-fit:contain}
.me-n{flex:1;display:flex;flex-direction:column}.me-n small{color:var(--ink-2);font-size:.8rem}
.me-opt strong{white-space:nowrap}
.me-wait,.me-msg{font-size:.88rem;color:var(--ink-2);display:flex;align-items:center;gap:8px}
.spin-g{width:16px;height:16px;border:2px solid var(--line);border-top-color:var(--g);border-radius:50%;animation:spg .8s linear infinite}
@keyframes spg{to{transform:rotate(360deg)}}
</style>
