<template>
  <div>
    <div class="a-head"><div><h1>Frete</h1><p>Valor e prazo por estado. O checkout calcula pelo estado do endereço; estados sem valor ficam como <b>"a combinar"</b>.</p></div>
      <button class="a-btn pri" :disabled="busy" @click="save">{{ busy ? 'Salvando...' : 'Salvar frete' }}</button></div>

    <section class="a-card a-sec">
      <h3>Melhor Envio <span class="a-pill" :class="me.from_cep && me.from_cep.replace(/\D/g, '').length === 8 ? 'ok' : 'warn'">{{ me.from_cep && me.from_cep.replace(/\D/g, '').length === 8 ? 'Cotação automática ativa' : 'Falta o CEP de origem' }}</span></h3>
      <p class="mut">O checkout cota PAC, SEDEX, Jadlog e as outras transportadoras pelo CEP do cliente. Se o Melhor Envio estiver fora do ar, vale a tabela por estado abaixo.</p>
      <div class="a-grid3">
        <div class="a-f"><label>CEP de origem (da loja) *</label><input v-model="me.from_cep" class="a-in" inputmode="numeric" placeholder="00000-000" maxlength="9"></div>
        <div class="a-f"><label>Dias extras de manuseio</label><input v-model.number="me.extra_days" class="a-in" type="number" min="0" step="1"></div>
      </div>
      <h4 class="sub">Remetente (aparece na etiqueta)</h4>
      <div class="a-grid3">
        <div class="a-f"><label>Nome / Razão social *</label><input v-model="me.from_name" class="a-in" placeholder="DLS Auto Peças"></div>
        <div class="a-f"><label>CNPJ ou CPF *</label><input v-model="me.from_doc" class="a-in" inputmode="numeric"></div>
        <div class="a-f"><label>Inscrição estadual</label><input v-model="me.from_ie" class="a-in" inputmode="numeric"></div>
        <div class="a-f"><label>Telefone *</label><input v-model="me.from_phone" class="a-in" inputmode="tel" placeholder="(47) 99999-7315"></div>
        <div class="a-f"><label>E-mail</label><input v-model="me.from_email" class="a-in" type="email" placeholder="comerciodlsautopeca@gmail.com"></div>
        <div class="a-f"><label>Agência (Jadlog/Loggi, se usar)</label><input v-model="me.agency" class="a-in" inputmode="numeric" placeholder="ID da agência no Melhor Envio"></div>
        <div class="a-f"><label>Rua *</label><input v-model="me.from_street" class="a-in" placeholder="Rua São Paulo"></div>
        <div class="a-f"><label>Número *</label><input v-model="me.from_number" class="a-in" placeholder="3339"></div>
        <div class="a-f"><label>Complemento</label><input v-model="me.from_complement" class="a-in"></div>
        <div class="a-f"><label>Bairro *</label><input v-model="me.from_district" class="a-in"></div>
        <div class="a-f"><label>Cidade *</label><input v-model="me.from_city" class="a-in" placeholder="Joinville"></div>
        <div class="a-f"><label>UF *</label><input v-model="me.from_state" class="a-in" maxlength="2" placeholder="SC"></div>
      </div>
      <h4 class="sub">Embalagem padrão (produtos sem medidas cadastradas)</h4>
      <div class="a-grid3 dims4">
        <div class="a-f"><label>Peso (kg)</label><input v-model.number="me.def_kg" class="a-in" type="number" min="0" step="0.1"></div>
        <div class="a-f"><label>Altura (cm)</label><input v-model.number="me.def_h" class="a-in" type="number" min="1"></div>
        <div class="a-f"><label>Largura (cm)</label><input v-model.number="me.def_w" class="a-in" type="number" min="1"></div>
        <div class="a-f"><label>Comprimento (cm)</label><input v-model.number="me.def_l" class="a-in" type="number" min="1"></div>
      </div>
    </section>

    <section class="a-card a-sec">
      <h3>Frete grátis</h3>
      <label class="a-chk"><span class="a-sw"><input v-model="freeOn" type="checkbox"><span></span></span>Oferecer frete grátis acima de um valor</label>
      <div v-if="freeOn" class="a-f" style="max-width:260px;margin-top:10px"><label>Pedidos a partir de (R$)</label><input v-model.number="freeMin" type="number" min="0" step="10" class="a-in"></div>
    </section>

    <section class="a-card a-sec">
      <div class="sh-h"><h3>Tabela por estado</h3>
        <div class="sh-fill"><input v-model.number="bulk.price" type="number" min="0" step="0.5" class="a-in" placeholder="Valor (R$)"><input v-model="bulk.days" class="a-in" placeholder="Prazo (ex.: 5 a 8 dias úteis)">
          <select v-model="bulk.reg" class="a-sel"><option value="">Aplicar em...</option><option v-for="(u, r) in REG" :key="r" :value="r">{{ r }}</option><option value="*">Todos os estados</option></select>
          <button class="a-btn sec" :disabled="!bulk.reg || bulk.price === ''" @click="applyBulk">Aplicar</button></div></div>
      <div class="sh-grid">
        <div v-for="uf in UFS" :key="uf" class="sh-row" :class="{ set: rows[uf].price !== '' && rows[uf].price != null }">
          <b>{{ uf }}</b>
          <input v-model.number="rows[uf].price" type="number" min="0" step="0.5" class="a-in" placeholder="A combinar" :aria-label="`Valor do frete para ${uf}`">
          <input v-model="rows[uf].days" class="a-in" placeholder="Prazo" :aria-label="`Prazo para ${uf}`">
        </div>
      </div>
    </section>
    <div v-if="toast" class="a-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { admin } from '../../services/admin'
const REG = { Sul: ['PR', 'RS', 'SC'], Sudeste: ['ES', 'MG', 'RJ', 'SP'], 'Centro-Oeste': ['DF', 'GO', 'MS', 'MT'], Nordeste: ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE'], Norte: ['AC', 'AM', 'AP', 'PA', 'RO', 'RR', 'TO'] }
const UFS = Object.values(REG).flat()
const rows = reactive(Object.fromEntries(UFS.map(u => [u, { price: '', days: '' }])))
const me = reactive({ from_cep: '', extra_days: 1, def_kg: 3, def_h: 20, def_w: 20, def_l: 30, from_name: 'DLS Auto Peças', from_doc: '', from_ie: '', from_phone: '47999997315', from_email: 'comerciodlsautopeca@gmail.com', agency: '', from_street: 'Rua São Paulo', from_number: '3339', from_complement: '', from_district: '', from_city: 'Joinville', from_state: 'SC' })
const freeOn = ref(false), freeMin = ref(500), busy = ref(false), toast = ref('')
const bulk = reactive({ price: '', days: '', reg: '' })
const flash = m => { toast.value = m; setTimeout(() => (toast.value = ''), 2400) }
const applyBulk = () => { for (const u of bulk.reg === '*' ? UFS : REG[bulk.reg]) { rows[u].price = bulk.price; if (bulk.days) rows[u].days = bulk.days } }
async function save() {
  busy.value = true
  try {
    const set = UFS.filter(u => rows[u].price !== '' && rows[u].price != null && !isNaN(rows[u].price))
    if (set.length) await admin.saveRates(set.map(u => ({ uf: u, price: Number(rows[u].price), days: rows[u].days || null, active: true })))
    for (const u of UFS.filter(u => !set.includes(u))) await admin.deleteRate(u)
    await admin.saveSetting('melhorenvio', { ...me, from_cep: String(me.from_cep || '').replace(/\D/g, '') })
    await admin.saveSetting('shipping', freeOn.value && freeMin.value > 0 ? { free_min: Number(freeMin.value) } : {})
    flash('Frete salvo')
  } catch (e) { flash('Erro: ' + e.message) }
  busy.value = false
}
onMounted(async () => {
  try {
    for (const r of await admin.rates()) if (rows[r.uf]) Object.assign(rows[r.uf], { price: Number(r.price), days: r.days || '' })
    Object.assign(me, await admin.setting('melhorenvio'))
    const s = await admin.setting('shipping'); if (s.free_min) { freeOn.value = true; freeMin.value = Number(s.free_min) }
  } catch {}
})
</script>

<style scoped>
.sh-h{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px}
.sh-fill{display:flex;gap:8px;flex-wrap:wrap}.sh-fill .a-in{width:150px}.sh-fill .a-in:nth-child(2){width:220px}
.sh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.sh-row{display:grid;grid-template-columns:40px 110px 1fr;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;border:1px solid var(--a-line)}
.sh-row.set{border-color:var(--a-g);background:rgba(0,168,89,.05)}.sh-row b{text-align:center}
.mut{color:var(--a-ink2);font-size:.85rem;margin:4px 0 12px}.sub{margin:14px 0 8px;font-size:.85rem;font-weight:800}.dims4{grid-template-columns:repeat(4,1fr)!important}.a-sec h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
@media (max-width:640px){.dims4{grid-template-columns:1fr 1fr!important}}
</style>
