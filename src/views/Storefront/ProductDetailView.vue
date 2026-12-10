<template>
  <div class="wrap pdp">
    <div v-if="loading" class="pdp-grid"><div class="skel" style="aspect-ratio:1"></div><div><div class="skel" style="height:40px;margin-bottom:14px"></div><div class="skel" style="height:320px"></div></div></div>
    <div v-else-if="!p" class="empty" style="margin:40px 0"><h3>Produto não encontrado</h3><p>Ele pode ter sido vendido ou removido.</p><RouterLink to="/catalogo" class="btn btn-primary" style="margin-top:16px">Ver catálogo</RouterLink></div>
    <template v-else>
      <nav class="crumbs" aria-label="Navegação"><RouterLink to="/">Início</RouterLink><span>›</span><RouterLink to="/catalogo">Catálogo</RouterLink><template v-if="p.category"><span>›</span><RouterLink :to="{ path: '/catalogo', query: { category: p.category.slug } }">{{ p.category.name }}</RouterLink></template></nav>
      <div class="pdp-grid">
        <!-- Galeria -->
        <section class="gal">
          <div class="gal-main box" @mousemove="zoomAt" @mouseleave="zoom = false" @mouseenter="zoom = canZoom && !!active">
            <img v-if="active" :src="active" :alt="p.name" :style="zoom ? `transform:scale(1.9);transform-origin:${zx}% ${zy}%` : ''">
            <div v-else class="pc-ph"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.4"><circle cx="24" cy="24" r="9"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6"/></svg><span>Foto em breve</span></div>
            <span v-if="discount" class="pc-badge off">-{{ discount }}%</span>
          </div>
          <div v-if="p.images.length > 1" class="thumbs">
            <button v-for="(im, i) in p.images" :key="i" :class="{ on: im.image === active }" @click="active = im.image" :aria-label="`Foto ${i + 1}`"><img :src="im.image" alt="" loading="lazy"></button>
          </div>
        </section>

        <!-- Compra -->
        <section class="buy">
          <div class="b-tags"><span class="chip">{{ cond }}</span><span v-if="p.brand_name" class="b-brand">{{ p.brand_name }}</span></div>
          <h1>{{ p.name }}</h1>
          <div v-if="fit !== null" class="fit" :class="fit ? 'ok' : 'no'">
            <svg v-if="fit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 13l4 4L19 7"/></svg>
            <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 8v5M12 17h.01"/><circle cx="12" cy="12" r="9"/></svg>
            <span v-if="fit">Serve no seu <b>{{ vLabel(myVehicle) }}</b></span>
            <span v-else>Não consta compatível com seu <b>{{ vLabel(myVehicle) }}</b>. Confirme com a gente.</span>
          </div>
          <p class="b-codes"><span v-if="p.sku">SKU {{ p.sku }}</span><span v-if="p.oem_code">OEM {{ p.oem_code }}</span></p>

          <div class="price box">
            <s v-if="discount">{{ brl(p.compare_at_price) }}</s>
            <div class="pr-pix"><strong>{{ brl(pix(p.price)) }}</strong><span class="chip">{{ Math.round(STORE.pixDiscount * 100) }}% off no PIX</span></div>
            <p class="pr-card">ou <b>{{ brl(p.price) }}</b> em até <b>{{ inst.n }}x de {{ brl(inst.each) }}</b> sem juros no cartão</p>
            <p v-if="discount" class="pr-save">Você economiza {{ brl(p.compare_at_price - pix(p.price)) }} pagando no PIX</p>

            <div class="stock" :class="{ low: p.stock > 0 && p.stock <= 2, out: p.stock < 1 }"><i></i>{{ p.stock < 1 ? 'Esgotado' : p.stock <= 2 ? `Últimas ${p.stock} unidades em estoque` : 'Em estoque, pronto para envio' }}</div>

            <div class="qty-row" v-if="p.stock > 0">
              <div class="qty"><button aria-label="Diminuir" @click="qty = Math.max(1, qty - 1)">−</button><span>{{ qty }}</span><button aria-label="Aumentar" @click="qty = Math.min(p.stock, qty + 1)">+</button></div>
              <button class="btn btn-buy grow" @click="buyNow">Comprar agora</button>
            </div>
            <button class="btn btn-primary full" :disabled="p.stock < 1" @click="add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>Adicionar ao carrinho</button>
            <a v-if="wa" :href="wa" target="_blank" rel="noopener" class="btn btn-wa full"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>Tirar dúvida no WhatsApp</a>
            <p v-if="wa" class="wa-hint">Resposta rápida: envie o modelo e o ano do veículo que confirmamos a compatibilidade.</p>
          </div>

          <form class="ship box" @submit.prevent="cep">
            <label for="cep"><b>Consultar entrega</b></label>
            <div class="ship-row"><input id="cep" v-model="zip" inputmode="numeric" maxlength="9" placeholder="00000-000" @input="zip = zip.replace(/\D/g, '').replace(/^(\d{5})(\d)/, '$1-$2')"><button class="btn btn-ghost" :disabled="zip.length < 9">OK</button></div>
            <p v-if="shipMsg" class="ship-msg">{{ shipMsg }}</p>
          </form>

          <ul class="assur">
            <li><b>Garantia de {{ STORE.warrantyMonths }} meses</b> com lacre de segurança</li>
            <li><b>Nota fiscal</b> em todas as compras</li>
            <li><b>Embalagem reforçada</b> para envio seguro</li>
          </ul>
        </section>
      </div>

      <!-- Detalhes -->
      <section class="det">
        <div class="tabs" role="tablist"><button v-for="t in tabs" :key="t.k" role="tab" :aria-selected="tab === t.k" :class="{ on: tab === t.k }" @click="tab = t.k">{{ t.l }}</button></div>
        <div class="box tab-body">
          <div v-if="tab === 'compat'">
            <table v-if="p.compatibilities.length" class="tbl"><thead><tr><th>Montadora</th><th>Modelo</th><th>Motor</th><th>Anos</th></tr></thead>
              <tbody><tr v-for="(c, i) in p.compatibilities" :key="i"><td>{{ c.maker }}</td><td>{{ c.model }}</td><td>{{ c.engine || '-' }}</td><td>{{ [c.start_year, c.end_year].filter(Boolean).join(' a ') || '-' }}</td></tr></tbody></table>
            <p v-else class="muted">Confirme a compatibilidade com nossa equipe informando o modelo e o ano do veículo.</p>
          </div>
          <div v-else-if="tab === 'desc'"><p class="desc">{{ p.description || 'Sem descrição.' }}</p></div>
          <div v-else><table class="tbl"><tbody><tr v-for="(v, k) in specRows" :key="k"><th>{{ k }}</th><td>{{ v }}</td></tr></tbody></table></div>
        </div>
      </section>

      <section v-if="related.length" class="sec">
        <div class="sec-h"><div><h2>Quem viu, também procurou</h2></div></div>
        <div class="grid-p"><ProductCard v-for="r in related" :key="r.id" :product="r" /></div>
      </section>

      <!-- Barra fixa no celular -->
      <div class="sticky-buy" v-if="p.stock > 0"><div><small>no PIX</small><strong>{{ brl(pix(p.price)) }}</strong></div><button class="btn btn-buy" @click="buyNow">Comprar</button></div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import ProductCard from '../../components/storefront/ProductCard.vue'
import { getProduct, listProducts } from '../../services/supabase'
import { useCartStore } from '../../stores/cartStore'
import { STORE, brl, pix, off, waLink, cartItem, installments } from '../../lib/store'
import { myVehicle, fits, vLabel } from '../../lib/vehicle'

const route = useRoute(), router = useRouter(), cart = useCartStore()
const p = ref(null), loading = ref(true), active = ref(null), qty = ref(1), related = ref([])
const zoom = ref(false), zx = ref(50), zy = ref(50), zip = ref(''), shipMsg = ref(''), tab = ref('compat')
const tabs = [{ k: 'compat', l: 'Compatibilidade' }, { k: 'desc', l: 'Descrição' }, { k: 'spec', l: 'Especificações' }]
const discount = computed(() => p.value ? off(p.value.price, p.value.compare_at_price) : 0)
const cond = computed(() => ({ novo: 'Novo', usado: 'Usado original', recondicionado: 'Recondicionado' })[p.value?.condition] || 'Usado original')
const specRows = computed(() => ({ Marca: p.value.brand_name || '-', SKU: p.value.sku || '-', 'Código OEM': p.value.oem_code || '-', Condição: cond.value, ...p.value.specs }))
const wa = computed(() => p.value && waLink([`Olá, DLS Auto Peças! 👋`, `Vi esta peça no site e quero confirmar se serve no meu veículo:`, '', `*${p.value.name}*`, `SKU ${p.value.sku || '-'}${p.value.oem_code ? ' · OEM ' + p.value.oem_code : ''}`, myVehicle.value ? `Meu veículo: ${vLabel(myVehicle.value)}` : 'Meu veículo (marca/modelo/ano): ', '', location.href].filter(Boolean).join('\n')))
const inst = computed(() => installments(p.value?.price || 0))
const fit = computed(() => fits(p.value, myVehicle.value))
// zoom só com mouse de verdade: no celular o toque ativava o zoom e a foto ficava cortada
const canZoom = typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
const zoomAt = e => { if (!canZoom) return; const r = e.currentTarget.getBoundingClientRect(); zx.value = (e.clientX - r.left) / r.width * 100; zy.value = (e.clientY - r.top) / r.height * 100 }
const add = () => cart.addItem(cartItem(p.value, qty.value))
const buyNow = () => { add(); cart.closeCart(); router.push('/checkout') }
const cep = async () => {
  shipMsg.value = 'Consultando...'
  try {
    const r = await fetch(`https://viacep.com.br/ws/${zip.value.replace(/\D/g, '')}/json/`).then(r => r.json())
    shipMsg.value = r.erro ? 'CEP não encontrado.' : `Entregamos em ${r.localidade} - ${r.uf}. O valor do frete é informado na confirmação do pedido.`
  } catch { shipMsg.value = 'Não foi possível consultar agora.' }
}
async function load() {
  loading.value = true; qty.value = 1; tab.value = 'compat'
  try {
    p.value = await getProduct(route.params.slug)
    active.value = p.value?.images?.[0]?.image || null
    if (p.value) { document.title = `${p.value.name} | ${STORE.name}`; const r = await listProducts({ category: p.value.category?.slug }); related.value = r.results.filter(x => x.id !== p.value.id).slice(0, 4) }
  } catch (e) { console.error(e); p.value = null } finally { loading.value = false }
}
watch(() => route.params.slug, s => s && load(), { immediate: true })
</script>

<style scoped>
.pdp{padding-bottom:60px}
.pdp-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:34px;align-items:start}
.gal{position:sticky;top:120px}
.gal-main{position:relative;aspect-ratio:1;overflow:hidden;display:grid;place-items:center;cursor:zoom-in;background:linear-gradient(160deg,#f7f9fa,#eef1f4)}
.gal-main img{width:100%;height:100%;object-fit:contain;padding:24px;transition:transform .25s ease-out}
.pc-ph{display:grid;place-items:center;gap:10px;color:#b7c0ca;font-weight:700;text-transform:uppercase;font-size:.8rem;letter-spacing:.08em}.pc-ph svg{width:90px}
.pc-badge{position:absolute;top:16px;left:16px;padding:6px 11px;border-radius:8px;font-weight:800;color:#fff;background:var(--red)}
.thumbs{display:flex;gap:10px;margin-top:12px;overflow-x:auto}
.thumbs button{flex:none;width:78px;height:78px;border-radius:12px;border:2px solid var(--line);background:var(--card);padding:4px;cursor:pointer}
.thumbs button.on{border-color:var(--g)}.thumbs img{width:100%;height:100%;object-fit:contain}
.b-tags{display:flex;align-items:center;gap:10px}
.b-brand{font-size:.8rem;font-weight:800;color:var(--ink-2);text-transform:uppercase;letter-spacing:.06em}
.buy h1{font-size:clamp(1.5rem,2.4vw,2rem);font-weight:800;letter-spacing:-.02em;line-height:1.15;color:var(--ink);margin:12px 0 6px}
.b-codes{display:flex;gap:14px;color:var(--ink-2);font-size:.85rem;margin-bottom:18px}
.price{padding:22px;display:flex;flex-direction:column;gap:6px}
.price s{color:var(--ink-2)}
.pr-pix{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.pr-pix strong{font-size:2.3rem;font-weight:800;letter-spacing:-.03em;color:var(--ink);line-height:1}
.pr-card{color:var(--ink-2)}.pr-card b{color:var(--ink)}
.pr-save{color:var(--g-d);font-weight:700;font-size:.9rem}
.stock{display:flex;align-items:center;gap:8px;margin:12px 0 6px;font-weight:700;color:var(--g-d);font-size:.92rem}
.stock i{width:9px;height:9px;border-radius:50%;background:currentColor;box-shadow:0 0 0 4px color-mix(in srgb,currentColor 20%,transparent)}
.stock.low{color:#b77900}.stock.out{color:var(--red)}
.qty-row{display:flex;gap:10px;margin-top:6px}
.qty{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:12px;height:48px}
.qty button{width:42px;height:100%;border:0;background:none;font-size:1.2rem;color:var(--ink);cursor:pointer}
.qty span{min-width:30px;text-align:center;font-weight:800;color:var(--ink)}
.grow{flex:1}.full{width:100%;margin-top:8px}
.ship{padding:16px 18px;margin-top:14px}
.ship label{color:var(--ink);font-size:.9rem}
.ship-row{display:flex;gap:8px;margin-top:8px}
.ship-row input{flex:1;height:44px;border:1.5px solid var(--line);border-radius:12px;padding:0 12px;background:var(--card);color:var(--ink);font:600 1rem inherit;outline:0}
.ship-row input:focus{border-color:var(--g)}.ship-row .btn{height:44px}
.ship-msg{margin-top:8px;font-size:.86rem;color:var(--ink-2)}
.assur{list-style:none;display:grid;gap:8px;margin-top:16px;color:var(--ink-2);font-size:.9rem}
.assur li{padding-left:24px;position:relative}.assur li::before{content:"✓";position:absolute;left:0;color:var(--g);font-weight:900}
.assur b{color:var(--ink)}
.det{margin-top:44px}
.tabs{display:flex;gap:6px;border-bottom:1px solid var(--line);margin-bottom:16px;overflow-x:auto}
.tabs button{padding:12px 18px;border:0;background:none;font-weight:700;color:var(--ink-2);cursor:pointer;border-bottom:3px solid transparent;white-space:nowrap}
.tabs button.on{color:var(--g-d);border-color:var(--g)}
.tab-body{padding:22px;overflow-x:auto}
.tbl{width:100%;border-collapse:collapse;font-size:.92rem}
.tbl th,.tbl td{text-align:left;padding:12px 14px;border-bottom:1px solid var(--line);color:var(--ink)}
.tbl thead th{font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--ink-2)}
.tbl tbody th{width:38%;color:var(--ink-2);font-weight:600}
.desc{white-space:pre-line;color:var(--ink);line-height:1.7}.muted{color:var(--ink-2)}
.sticky-buy{display:none}
@media (max-width:900px){
  .pdp-grid{grid-template-columns:minmax(0,1fr);gap:18px}.gal{position:static}
  .sticky-buy{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:150;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px calc(12px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);box-shadow:0 -10px 30px -10px rgba(0,0,0,.2)}
  .sticky-buy small{display:block;color:var(--ink-2);font-size:.75rem}.sticky-buy strong{font-size:1.3rem;color:var(--ink)}
  .sticky-buy .btn{flex:1;max-width:220px}
  .pdp{padding-bottom:110px}
}
.fit{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:12px;font-size:.9rem;margin:6px 0 10px}
.fit svg{width:20px;height:20px;flex:none}.fit.ok{background:#e6f7ee;color:#00753e}.fit.no{background:#fff4e5;color:#9a5b00}
.btn-wa{background:#25d366;color:#fff;border:0}.btn-wa:hover{background:#1ebe5a}.btn-wa svg{width:20px;height:20px}
.wa-hint{font-size:.78rem;color:var(--ink-2);text-align:center;margin-top:6px}
</style>
