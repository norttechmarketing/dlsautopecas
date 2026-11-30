<template>
  <div class="wrap cat-page">
    <nav class="crumbs" aria-label="Navegação"><RouterLink to="/">Início</RouterLink><span>›</span><span>Catálogo</span><template v-if="title !== 'Todas as peças'"><span>›</span><span>{{ title }}</span></template></nav>
    <header class="cp-h">
      <div><h1>{{ title }}</h1><p v-if="!store.loading">{{ store.totalItems }} {{ store.totalItems === 1 ? 'peça encontrada' : 'peças encontradas' }}</p></div>
      <div class="cp-tools">
        <button class="btn btn-ghost f-open" @click="drawer = true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M7 12h10M10 18h4"/></svg>Filtros<span v-if="activeCount" class="f-n">{{ activeCount }}</span></button>
        <div class="field sort"><label for="srt" class="sr">Ordenar</label>
          <select id="srt" :value="q.sort || 'relevance'" @change="set({ sort: $event.target.value === 'relevance' ? '' : $event.target.value })">
            <option value="relevance">Mais relevantes</option><option value="newest">Mais recentes</option><option value="price_asc">Menor preço</option><option value="price_desc">Maior preço</option>
          </select></div>
      </div>
    </header>

    <VehicleFinder v-if="!q.maker" class="cp-vf" />
    <div v-if="chips.length" class="chips">
      <button v-for="c in chips" :key="c.k + c.v" class="chip" @click="removeChip(c)">{{ c.label }} ✕</button>
      <button class="clear" @click="clear">Limpar tudo</button>
    </div>

    <div class="cp-body">
      <aside class="filters" :class="{ open: drawer }" aria-label="Filtros">
        <div class="f-top"><b>Filtros</b><button aria-label="Fechar filtros" @click="drawer = false">✕</button></div>
        <form class="f-sec" @submit.prevent="set({ search: term.trim() }); drawer = false">
          <h3>Buscar</h3>
          <div class="f-search"><input v-model="term" placeholder="Nome, OEM ou SKU" aria-label="Buscar no catálogo"><button aria-label="Buscar">→</button></div>
        </form>
        <div class="f-sec"><h3>Categoria</h3>
          <label v-for="c in cats" :key="c.slug" class="opt"><input type="checkbox" :checked="has('category', c.slug)" @change="toggle('category', c.slug)"><span>{{ c.name }}</span></label></div>
        <div class="f-sec"><h3>Montadora do veículo</h3>
          <label v-for="m in makers" :key="m" class="opt"><input type="radio" name="mk" :checked="q.maker === m" @change="set({ maker: m, model: '', year: '' })"><span>{{ m }}</span></label>
          <button v-if="q.maker" class="lnk" @click="set({ maker: '', model: '', year: '' })">Qualquer montadora</button></div>
        <div class="f-sec"><h3>Marca da peça</h3>
          <label v-for="b in brands" :key="b.name" class="opt"><input type="checkbox" :checked="has('brand', b.name)" @change="toggle('brand', b.name)"><span>{{ b.name }}</span></label></div>
        <button class="btn btn-primary f-apply" @click="drawer = false">Ver {{ store.totalItems }} peças</button>
      </aside>
      <div v-if="drawer" class="f-scrim" @click="drawer = false"></div>

      <section class="cp-list">
        <div v-if="store.loading" class="grid-p"><div v-for="n in 12" :key="n" class="skel" style="aspect-ratio:.62"></div></div>
        <div v-else-if="store.error" class="empty"><h3>Não foi possível carregar</h3><p>{{ store.error }}</p><button class="btn btn-primary" style="margin-top:16px" @click="load">Tentar de novo</button></div>
        <div v-else-if="!store.products.length" class="empty"><h3>Nenhuma peça encontrada</h3><p v-if="q.model">Ainda não temos peça cadastrada para esse veículo. Fale com a gente: muitas peças chegam sob encomenda.</p><p v-else>Tente remover algum filtro ou buscar por outro termo.</p><button class="btn btn-ghost" style="margin-top:16px" @click="clear">Limpar filtros</button></div>
        <div v-else class="grid-p"><ProductCard v-for="p in store.products" :key="p.id" :product="p" /></div>
        <nav v-if="store.totalPages > 1 && !store.loading" class="pager" aria-label="Páginas">
          <button :disabled="page <= 1" @click="set({ page: page - 1 }, true)">‹ Anterior</button>
          <button v-for="n in pages" :key="n" :class="{ on: n === page }" @click="set({ page: n }, true)">{{ n }}</button>
          <button :disabled="page >= store.totalPages" @click="set({ page: page + 1 }, true)">Próxima ›</button>
        </nav>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import VehicleFinder from '../../components/storefront/VehicleFinder.vue'
import ProductCard from '../../components/storefront/ProductCard.vue'
import { useProductStore } from '../../stores/productStore'
import { listCategories, listBrands } from '../../services/supabase'

const route = useRoute(), router = useRouter(), store = useProductStore()
const cats = ref([]), brands = ref([]), drawer = ref(false), term = ref('')
const makers = ['Mercedes-Benz', 'Volvo', 'Scania', 'Volkswagen', 'Iveco', 'Ford', 'DAF']
const q = computed(() => route.query)
const page = computed(() => Number(q.value.page) || 1)
const list = k => String(q.value[k] || '').split(',').filter(Boolean)
const has = (k, v) => list(k).includes(v)
const set = (patch, keepPage) => {
  const n = { ...q.value, ...patch }; if (!keepPage) delete n.page
  Object.keys(n).forEach(k => { if (n[k] === '' || n[k] == null) delete n[k] })
  router.push({ query: n }); if (keepPage) scrollTo({ top: 0, behavior: 'smooth' })
}
const toggle = (k, v) => { const l = list(k); set({ [k]: (l.includes(v) ? l.filter(x => x !== v) : [...l, v]).join(',') }) }
const clear = () => { term.value = ''; router.push({ query: {} }) }
const chips = computed(() => [
  ...list('category').map(v => ({ k: 'category', v, label: cats.value.find(c => c.slug === v)?.name || v })),
  ...list('brand').map(v => ({ k: 'brand', v, label: v })),
  ...(q.value.maker ? [{ k: 'maker', v: q.value.maker, label: '🚚 ' + [q.value.maker, q.value.model, q.value.year].filter(Boolean).join(' ') }] : []),
  ...(q.value.search ? [{ k: 'search', v: q.value.search, label: `“${q.value.search}”` }] : [])
])
const activeCount = computed(() => chips.value.length)
const removeChip = c => (c.k === 'category' || c.k === 'brand') ? toggle(c.k, c.v) : c.k === 'maker' ? set({ maker: '', model: '', year: '' }) : set({ [c.k]: '' })
const title = computed(() => {
  if (q.value.search) return `Resultados para “${q.value.search}”`
  const c = list('category'); if (c.length === 1) return cats.value.find(x => x.slug === c[0])?.name || 'Catálogo'
  if (q.value.maker) return `Peças para ${[q.value.maker, q.value.model, q.value.year].filter(Boolean).join(' ')}`
  return 'Todas as peças'
})
const pages = computed(() => { const t = store.totalPages, s = Math.max(1, Math.min(page.value - 2, t - 4)); return Array.from({ length: Math.min(5, t) }, (_, i) => s + i) })
const load = () => store.fetchProducts(q.value)
watch(q, () => { term.value = q.value.search || ''; load() })
onMounted(async () => { term.value = q.value.search || ''; load(); [cats.value, brands.value] = await Promise.all([listCategories(), listBrands()]) })
</script>

<style scoped>
.cat-page{padding-bottom:60px}
.cp-vf{margin-bottom:18px}
.cp-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:16px}
.cp-h h1{font-size:clamp(1.5rem,2.6vw,2.1rem);font-weight:800;letter-spacing:-.02em;color:var(--ink)}
.cp-h p{color:var(--ink-2);font-size:.92rem}
.cp-tools{display:flex;gap:10px;align-items:center}
.sort select{min-width:190px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.f-open{display:none;position:relative}
.f-n{display:grid;place-items:center;min-width:20px;height:20px;border-radius:10px;background:var(--g);color:#fff;font-size:.72rem}
.chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:18px}
.chips .chip{border:0;cursor:pointer}
.clear{border:0;background:none;color:var(--ink-2);font-weight:700;cursor:pointer;text-decoration:underline}
.cp-body{display:grid;grid-template-columns:260px 1fr;gap:26px;align-items:start}
.filters{position:sticky;top:120px;background:var(--card);border:1px solid var(--line);border-radius:var(--r-lg);padding:8px 18px 18px;max-height:calc(100vh - 140px);overflow:auto}
.f-top,.f-apply{display:none}
.f-sec{padding:16px 0;border-bottom:1px solid var(--line)}
.f-sec:last-of-type{border:0}
.f-sec h3{font-size:.8rem;text-transform:uppercase;letter-spacing:.08em;color:var(--ink-2);margin-bottom:10px}
.opt{display:flex;align-items:center;gap:10px;padding:6px 0;cursor:pointer;color:var(--ink);font-size:.92rem}
.opt input{width:18px;height:18px;accent-color:var(--g)}
.lnk{border:0;background:none;color:var(--g-d);font-weight:700;cursor:pointer;padding:6px 0}
.f-search{display:flex;border:1.5px solid var(--line);border-radius:12px;overflow:hidden}
.f-search input{flex:1;height:42px;border:0;padding:0 12px;background:transparent;color:var(--ink);outline:0;min-width:0}
.f-search button{width:44px;border:0;background:var(--g);color:#fff;font-size:1.1rem;cursor:pointer}
.pager{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin-top:34px}
.pager button{min-width:44px;height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-weight:700;cursor:pointer}
.pager button.on{background:var(--g);border-color:var(--g);color:#fff}
.pager button:disabled{opacity:.4;cursor:default}
@media (max-width:960px){
  .cp-body{grid-template-columns:1fr}.f-open{display:inline-flex}
  .filters{position:fixed;inset:0 0 0 auto;width:min(360px,88vw);max-height:none;top:0;border-radius:0;z-index:300;transform:translateX(100%);transition:transform .4s var(--ease);padding:0 20px 90px}
  .filters.open{transform:none}
  .f-top{display:flex;justify-content:space-between;align-items:center;position:sticky;top:0;background:var(--card);padding:18px 0;font-size:1.1rem;color:var(--ink);z-index:1}
  .f-top button{border:0;background:none;font-size:1.2rem;color:var(--ink);cursor:pointer}
  .f-apply{display:flex;position:fixed;bottom:16px;left:20px;right:20px}
  .f-scrim{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:299}
  .cp-h{flex-direction:column;align-items:stretch}.cp-tools{justify-content:space-between}.sort select{min-width:0}
}
</style>
