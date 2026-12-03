<template>
  <div class="cp">
    <div v-if="result?.paid" class="cp-ok">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 13l4 4L19 7"/></svg>
      <h2>Pagamento aprovado!</h2>
      <p>{{ result.installments > 1 ? `${result.installments}x de ${brl(total / result.installments)}` : brl(total) }} no cartão {{ result.brand ? result.brand.toLowerCase() : '' }} {{ result.last4 ? 'final ' + result.last4 : '' }}. Já estamos separando seu pedido.</p>
    </div>
    <div v-else-if="result && !result.paid" class="cp-ok wait">
      <h2>Pagamento em análise</h2>
      <p>A operadora está analisando a transação. Você recebe a confirmação por e-mail em instantes.</p>
    </div>

    <form v-else class="cp-form" autocomplete="on" @submit.prevent="submit">
      <h2>Pague com cartão de crédito</h2>
      <p class="muted">Seus dados são enviados criptografados direto para o Asaas e não ficam salvos na loja.</p>

      <div class="card3d" :class="[brand, { flip: cvvFocus }]" aria-hidden="true">
        <div class="cf front">
          <div class="cf-top"><span class="chip-c"></span><b>{{ BRAND_NAME[brand] || '' }}</b></div>
          <div class="cf-num">{{ masked }}</div>
          <div class="cf-bot"><span>{{ f.holder || 'NOME NO CARTÃO' }}</span><span>{{ f.exp || 'MM/AA' }}</span></div>
        </div>
        <div class="cf back"><div class="strip"></div><div class="cvvb">{{ f.cvv ? '•'.repeat(f.cvv.length) : 'CVV' }}</div></div>
      </div>

      <div class="field"><label for="cc-n">Número do cartão</label>
        <input id="cc-n" v-model="f.number" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="23" required @input="f.number = fmtNum(f.number)" :class="{ bad: touched && !numOk }"></div>
      <div class="field"><label for="cc-h">Nome impresso no cartão</label>
        <input id="cc-h" v-model="f.holder" autocomplete="cc-name" placeholder="Como está no cartão" required @input="f.holder = f.holder.toUpperCase()"></div>
      <div class="row2">
        <div class="field"><label for="cc-e">Validade</label>
          <input id="cc-e" v-model="f.exp" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5" required @input="f.exp = fmtExp(f.exp)" :class="{ bad: touched && !expOk }"></div>
        <div class="field"><label for="cc-c">CVV</label>
          <input id="cc-c" v-model="f.cvv" inputmode="numeric" autocomplete="cc-csc" placeholder="123" maxlength="4" required @focus="cvvFocus = true" @blur="cvvFocus = false" @input="f.cvv = f.cvv.replace(/\D/g, '')"></div>
      </div>
      <div class="row2">
        <div class="field"><label for="cc-p">Parcelas</label>
          <select id="cc-p" v-model.number="f.inst"><option v-for="n in maxInst" :key="n" :value="n">{{ n }}x de {{ brl(Math.round(total / n * 100) / 100) }} sem juros</option></select></div>
        <div class="field"><label for="cc-d">CPF/CNPJ do titular</label>
          <input id="cc-d" v-model="f.doc" inputmode="numeric" placeholder="Somente números" required></div>
      </div>

      <p v-if="err" class="cp-err" role="alert">{{ err }}</p>
      <button class="btn btn-buy big full" :disabled="busy">
        <span v-if="busy" class="spin"></span>{{ busy ? 'Processando pagamento...' : `Pagar ${brl(total)}` }}
      </button>
      <p class="cp-safe"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Pagamento processado com segurança pelo Asaas</p>
    </form>
  </div>
</template>

<script setup>
import { reactive, ref, computed } from 'vue'
import { useOrderStore } from '../../stores/orderStore'
import { brl } from '../../lib/store'
const props = defineProps({ code: String, total: Number, maxInst: { type: Number, default: 1 }, inst: { type: Number, default: 1 }, doc: String })
const orders = useOrderStore()
const f = reactive({ number: '', holder: '', exp: '', cvv: '', inst: Math.min(props.inst, props.maxInst), doc: props.doc || '' })
const busy = ref(false), err = ref(''), touched = ref(false), cvvFocus = ref(false), result = ref(null)
const BRAND_NAME = { visa: 'VISA', master: 'Mastercard', amex: 'AMEX', elo: 'elo', hiper: 'Hipercard', diners: 'Diners' }
const digits = v => String(v || '').replace(/\D/g, '')
const brand = computed(() => {
  const n = digits(f.number)
  if (/^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/.test(n)) return 'elo'
  if (/^(606282|3841)/.test(n)) return 'hiper'
  if (/^3[47]/.test(n)) return 'amex'
  if (/^3(0[0-5]|[68])/.test(n)) return 'diners'
  if (/^4/.test(n)) return 'visa'
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'master'
  return ''
})
const fmtNum = v => digits(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
const fmtExp = v => { const d = digits(v).slice(0, 4); return d.length > 2 ? d.slice(0, 2) + '/' + d.slice(2) : d }
const masked = computed(() => (fmtNum(f.number) || '•••• •••• •••• ••••'))
const luhn = n => { let s = 0, alt = false; for (let i = n.length - 1; i >= 0; i--) { let d = +n[i]; if (alt) { d *= 2; if (d > 9) d -= 9 } s += d; alt = !alt } return s % 10 === 0 }
const numOk = computed(() => { const n = digits(f.number); return n.length >= 13 && luhn(n) })
const expOk = computed(() => { const [m, y] = f.exp.split('/').map(Number); if (!(m >= 1 && m <= 12) || !y) return false; const end = new Date(2000 + y, m, 1); return end > new Date() })
async function submit() {
  touched.value = true; err.value = ''
  if (!numOk.value) return (err.value = 'Número do cartão inválido.')
  if (!expOk.value) return (err.value = 'Validade inválida ou vencida.')
  if (f.cvv.length < 3) return (err.value = 'CVV inválido.')
  const d = digits(f.doc); if (d.length !== 11 && d.length !== 14) return (err.value = 'Informe o CPF ou CNPJ do titular do cartão.')
  busy.value = true
  const [m, y] = f.exp.split('/')
  const r = await orders.payCard(props.code, { number: digits(f.number), holder: f.holder.trim(), month: m, year: y, cvv: f.cvv }, f.inst, d)
  busy.value = false
  if (r.ok) { result.value = r.data; f.number = ''; f.cvv = '' } else { err.value = r.error; f.cvv = '' }
}
</script>

<style scoped>
.cp{text-align:left;max-width:440px;margin:0 auto}
.cp h2{font-size:1.25rem;font-weight:800;text-align:center}.cp .muted{text-align:center;font-size:.86rem;margin:6px 0 18px}
.field{display:flex;flex-direction:column;gap:5px;margin-bottom:12px}
.field label{font-size:.78rem;font-weight:700;color:var(--ink-2)}
.field input,.field select{width:100%;min-width:0;box-sizing:border-box;height:48px;border:1.5px solid var(--line);border-radius:12px;padding:0 14px;font:inherit;background:#fff;transition:border-color .2s,box-shadow .2s}
.field input:focus,.field select:focus{outline:none;border-color:var(--g);box-shadow:0 0 0 4px rgba(0,168,89,.12)}
.field input.bad{border-color:#d93636}
.row2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.full{width:100%}.cp-form .btn{height:54px;font-size:1.05rem;font-weight:800;display:flex;align-items:center;justify-content:center}.row2>.field{min-width:0}.cp-err{background:#fdecec;color:#b42318;padding:10px 14px;border-radius:10px;font-size:.88rem;margin-bottom:12px}
.cp-safe{display:flex;align-items:center;justify-content:center;gap:6px;font-size:.78rem;color:var(--ink-2);margin-top:10px}.cp-safe svg{width:14px;height:14px}
.spin{width:16px;height:16px;border:2px solid rgba(255,255,255,.4);border-top-color:#fff;border-radius:50%;display:inline-block;margin-right:8px;animation:sp .8s linear infinite;vertical-align:-3px}
@keyframes sp{to{transform:rotate(360deg)}}
/* cartão animado */
.card3d{position:relative;width:100%;max-width:340px;aspect-ratio:1.586;margin:0 auto 20px;perspective:1000px}
.cf{position:absolute;inset:0;border-radius:16px;padding:20px;color:#fff;backface-visibility:hidden;transition:transform .6s cubic-bezier(.2,.7,.2,1);background:linear-gradient(135deg,#1d2b24,#0b1a12);box-shadow:0 18px 40px -18px rgba(0,0,0,.6);display:flex;flex-direction:column;justify-content:space-between;font-family:ui-monospace,Menlo,monospace}
.back{transform:rotateY(180deg);padding:20px 0}.flip .front{transform:rotateY(180deg)}.flip .back{transform:rotateY(360deg)}
.visa .cf{background:linear-gradient(135deg,#1a3fa0,#0b1f5c)}.master .cf{background:linear-gradient(135deg,#3a3a3a,#111)}
.elo .cf{background:linear-gradient(135deg,#222,#000)}.amex .cf{background:linear-gradient(135deg,#1c7f9e,#0e4a5e)}.hiper .cf{background:linear-gradient(135deg,#b3122e,#6b0a1a)}
.cf-top{display:flex;justify-content:space-between;align-items:center}.cf-top b{font-family:Inter,sans-serif;font-style:italic;font-size:1.1rem}
.chip-c{width:42px;height:30px;border-radius:6px;background:linear-gradient(135deg,#e9d38a,#b8994a)}
.cf-num{font-size:clamp(1rem,4.6vw,1.3rem);letter-spacing:.08em}
.cf-bot{display:flex;justify-content:space-between;font-size:.78rem;text-transform:uppercase;gap:10px}.cf-bot span:first-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.strip{height:40px;background:#000;margin-top:6px}.cvvb{margin:18px 20px 0 auto;width:70px;height:32px;background:#fff;color:#111;border-radius:6px;display:grid;place-items:center}
.cp-ok{text-align:center;padding:10px 0}.cp-ok svg{width:64px;height:64px;color:#fff;background:var(--g);border-radius:50%;padding:14px;margin-bottom:12px;animation:pop .5s cubic-bezier(.2,1.4,.4,1)}
.cp-ok p{color:var(--ink-2);margin-top:8px}.cp-ok.wait h2{color:#9a5b00}
@keyframes pop{from{transform:scale(.3);opacity:0}}
@media (prefers-reduced-motion:reduce){.cf{transition:none}}
</style>
