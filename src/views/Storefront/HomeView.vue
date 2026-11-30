<template>
  <div class="home">
    <!-- Banners promocionais -->
    <section class="bn" @mouseenter="pause = true" @mouseleave="pause = false" aria-roledescription="carrossel" aria-label="Promoções">
      <div class="bn-track" :style="`transform:translateX(${-cur * 100}%)`" @touchstart.passive="ts = $event.touches[0].clientX" @touchend.passive="swipe($event.changedTouches[0].clientX)">
        <!-- banners cadastrados no painel (imagem) -->
        <RouterLink v-for="b in dbBanners" :key="'db' + b.id" :to="b.link || '/catalogo'" class="bn-slide img" :aria-label="b.title">
          <picture><source v-if="b.image_mobile" media="(max-width:700px)" :srcset="b.image_mobile"><img :src="b.image_desktop" :alt="b.title"></picture>
        </RouterLink>
        <!-- banners padrão da loja -->
        <RouterLink v-for="(b, i) in dbBanners.length ? [] : promos" :key="i" :to="b.to" class="bn-slide promo" :class="b.tone" :style="b.bg ? `background-image:url(${b.bg})` : ''">
          <div class="wrap bn-in">
            <div class="bn-tx">
              <span class="bn-tag">{{ b.tag }}</span>
              <h2 :class="{ h1: i === 0 }"><span>{{ b.l1 }}</span><b>{{ b.l2 }}</b></h2>
              <p>{{ b.text }}</p>
              <span class="bn-cta">{{ b.cta }} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
            </div>
            <div v-if="b.s2" class="bn-seal" aria-hidden="true"><small>{{ b.s1 }}</small><strong>{{ b.s2 }}</strong><em>{{ b.s3 }}</em></div>
            <div class="bn-art" aria-hidden="true" v-html="b.art"></div>
          </div>
        </RouterLink>
      </div>
      <button class="bn-arr l" aria-label="Banner anterior" @click="go(cur - 1)">‹</button>
      <button class="bn-arr r" aria-label="Próximo banner" @click="go(cur + 1)">›</button>
      <div class="bn-dots"><button v-for="n in total" :key="n" :class="{ on: n - 1 === cur }" :aria-label="`Banner ${n}`" @click="go(n - 1)"><i :style="n - 1 === cur && !pause ? `animation-duration:${DUR}ms` : ''"></i></button></div>
    </section>

    <!-- Busca por veículo -->
    <section class="wrap"><VehicleFinder /></section>

    <!-- Benefícios -->
    <section class="perks wrap">
      <div v-for="(b, i) in perks" :key="b.t" class="perk" v-reveal="i"><span v-html="b.i"></span><div><strong>{{ b.t }}</strong><small>{{ b.d }}</small></div></div>
    </section>

    <!-- Categorias -->
    <section class="sec wrap">
      <div class="sec-h" v-reveal><div><h2>Soluções para o seu diesel</h2><p>Escolha a categoria e encontre a peça certa</p></div>
        <div class="cc-nav"><button aria-label="Anterior" @click="slide(catRail, -1)">‹</button><button aria-label="Próximo" @click="slide(catRail, 1)">›</button></div></div>
      <div class="cc-rail" ref="catRail">
        <RouterLink v-for="(c, i) in cats" :key="c.slug" v-reveal="i % 4" :to="{ path: '/catalogo', query: { category: c.slug } }" class="cc" :class="{ noimg: !CAT_IMG[c.slug] }">
          <img v-if="CAT_IMG[c.slug]" :src="CAT_IMG[c.slug]" :alt="c.name" loading="lazy" decoding="async">
          <span v-else class="cc-ic" v-html="ICONS[c.icon] || ICONS.gear"></span>
          <div class="cc-t"><b>{{ c.name }}</b><small>{{ CAT_SUB[c.slug] || 'Peças revisadas com garantia' }}</small></div>
          <span class="cc-go" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </RouterLink>
      </div>
    </section>

    <!-- Ofertas -->
    <section class="sec deals">
      <div class="wrap">
        <div class="deal-h" v-reveal>
          <div class="dh-l">
            <span class="dh-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg></span>
            <div><span class="dh-k">Seleção DLS</span><h2>Ofertas em destaque</h2><p>Peças revisadas, com nota fiscal e garantia, pelo melhor preço.</p></div>
          </div>
          <div class="dh-r">
            <span class="dh-pix"><b>{{ Math.round(STORE.pixDiscount * 100) }}% OFF</b> extra no PIX</span>
            <RouterLink class="dh-btn" :to="{ path: '/catalogo', query: { sort: 'relevance' } }">Ver todas as ofertas <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></RouterLink>
          </div>
        </div>
        <div class="rail" ref="rail">
          <template v-if="loading"><div v-for="n in 5" :key="n" class="skel rail-sk"></div></template>
          <ProductCard v-for="p in featured" v-else :key="p.id" :product="p" />
        </div>
        <div class="rail-nav" v-if="featured.length > 4"><button aria-label="Anterior" @click="scroll(-1)">‹</button><button aria-label="Próximo" @click="scroll(1)">›</button></div>
      </div>
    </section>

    <!-- Por que a DLS (mosaico) -->
    <section class="bento-sec">
      <div class="wrap">
        <div class="bento-h" v-reveal><span class="chip">Por que comprar na DLS</span><h2>Peça usada com procedência, nota fiscal e garantia.</h2></div>
        <div class="bento">
          <RouterLink to="/catalogo" class="bt bt-a" v-reveal><img :src="bannerPick" alt="" loading="lazy"><div class="bt-t"><h3>Peças conferidas uma a uma</h3><p>Cada peça é revisada antes de sair do nosso estoque em Joinville.</p></div></RouterLink>
          <div class="bt bt-b" v-reveal="1"><img :src="bannerDif" alt="" loading="lazy"><div class="bt-t"><h3>Garantia de {{ STORE.warrantyMonths }} meses com lacre de segurança</h3></div></div>
          <div class="bt bt-c" v-reveal="2"><img :src="IMG('turbina')" alt="" loading="lazy"><div class="bt-t"><h3>Nota fiscal em todas as compras</h3></div></div>
          <a :href="wa || '#'" target="_blank" rel="noopener" class="bt bt-d" v-reveal="3"><img :src="bannerCapo" alt="" loading="lazy"><div class="bt-t"><h3>Especialistas em diesel no WhatsApp</h3></div></a>
        </div>
      </div>
    </section>

    <!-- Novidades -->
    <section class="sec wrap">
      <div class="sec-h" v-reveal><div><h2>Chegaram agora</h2><p>As últimas peças adicionadas ao estoque</p></div><RouterLink :to="{ path: '/catalogo', query: { sort: 'newest' } }">Ver catálogo</RouterLink></div>
      <div class="grid-p">
        <template v-if="loading"><div v-for="n in 8" :key="n" class="skel" style="aspect-ratio:.62"></div></template>
        <ProductCard v-for="p in latest" v-else :key="p.id" :product="p" />
      </div>
      <div v-if="!loading && !latest.length" class="empty"><h3>Catálogo em atualização</h3><p>Em breve novas peças por aqui.</p></div>
    </section>

    <!-- Atendimento -->
    <section class="help wrap">
      <div class="help-in" v-reveal>
        <div><h2>Não achou a peça?</h2><p>Nossa equipe procura no estoque e te responde com preço e disponibilidade.</p></div>
        <a v-if="wa" :href="wa" target="_blank" rel="noopener" class="btn btn-wa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>Falar no WhatsApp</a>
        <RouterLink v-else to="/catalogo" class="btn btn-buy">Ver catálogo completo</RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import VehicleFinder from '../../components/storefront/VehicleFinder.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '../../components/storefront/ProductCard.vue'
import { listProducts, listCategories, listBanners } from '../../services/supabase'
import { STORE, waLink, WA_HELLO } from '../../lib/store'
import bannerCapo from '../../assets/banner-capo.webp'
import bannerDif from '../../assets/banner-diferencial.webp'
import bannerPick from '../../assets/banner-pickup.webp'

const router = useRouter()
const loading = ref(true), featured = ref([]), latest = ref([]), cats = ref([]), rail = ref(null)
const fMaker = ref(''), fCat = ref(''), fQ = ref('')
const wa = waLink(WA_HELLO)
const makers = ['Mercedes-Benz', 'Volvo', 'Scania', 'Volkswagen', 'Iveco', 'Ford', 'DAF']

const I = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const ICONS = {
  engine: I('<path d="M4 10h3l2-3h6l2 3h3v6h-3l-2 2H9l-2-2H4z"/><path d="M8 4h8"/>'),
  fuel: I('<path d="M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z"/>'),
  turbo: I('<circle cx="12" cy="12" r="8"/><path d="M12 4c2 3 2 5 0 8s-2 5 0 8M4 12c3-2 5-2 8 0s5 2 8 0"/>'),
  gear: I('<circle cx="12" cy="12" r="3.2"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
  spring: I('<path d="M7 3h10M7 21h10M7 6l10 2-10 2 10 2-10 2 10 2-10 2"/>'),
  brake: I('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M17 5a9 9 0 0 1 2 4"/>'),
  bolt: I('<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'),
  drop: I('<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9 15a3 3 0 0 0 3 3"/>')
}
const perks = [
  { t: `${Math.round(STORE.pixDiscount * 100)}% de desconto`, d: 'no PIX ou depósito', i: I('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>') },
  { t: `Garantia de ${STORE.warrantyMonths} meses`, d: 'com lacre de segurança', i: I('<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/>') },
  { t: 'Nota fiscal', d: 'em todas as peças', i: I('<path d="M7 3h10v18l-3-2-2 2-2-2-3 2z"/><path d="M10 8h4M10 12h4"/>') },
  { t: 'Embalagem reforçada', d: 'envio para todo o Brasil', i: I('<path d="M3 7l9-4 9 4v10l-9 4-9-4z"/><path d="M3 7l9 4 9-4M12 11v10"/>') }
]
const IMG = n => `${import.meta.env.BASE_URL}produtos/${n}.webp`
const CAT_IMG = { turbo: IMG('turbina'), 'injecao-diesel': IMG('bico-injetor'), motor: IMG('filtro-oleo'), arrefecimento: IMG('intercooler'), filtros: IMG('filtro-ar') }
const CAT_SUB = { motor: 'que mantêm o motor rodando', 'injecao-diesel': 'bicos, bombas e common rail', turbo: 'turbinas e componentes', cambio: 'que aguentam o trabalho pesado', suspensao: 'para rodar firme na estrada', freios: 'segurança em cada parada', eletrica: 'sensores, motores e chicotes', arrefecimento: 'intercoolers e radiadores' }
const catRail = ref(null)
const slide = (el, d) => el?.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' })
const trust = ['Peças conferidas antes do envio', 'Nota fiscal em todos os pedidos', 'Lacre de segurança e garantia', 'Atendimento especializado em diesel']
const ART = d => `<svg viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const promos = [
  { tone: 'photo', bg: bannerCapo, tag: 'Peças originais usadas', l1: 'Lataria e peças', l2: 'com procedência', text: 'Peças conferidas, com nota fiscal e garantia de 3 meses. Envio para todo o Brasil.', cta: 'Ver catálogo', to: '/catalogo', s1: '', s2: '', s3: '', art: '' },
  { tone: 'pd', bg: bannerDif, tag: 'Ofertas da semana', l1: 'Peças diesel', l2: 'com preço de verdade', text: 'Seleção de peças revisadas com o melhor custo-benefício da linha pesada.', cta: 'Ver ofertas', to: '/catalogo?sort=relevance', s1: 'Pagando no PIX', s2: `${Math.round(STORE.pixDiscount * 100)}%`, s3: 'OFF', art: ART('<circle cx="150" cy="150" r="88"/><circle cx="150" cy="150" r="30"/><path d="M150 40v34M150 226v34M40 150h34M226 150h34M72 72l24 24M204 204l24 24M72 228l24-24M204 96l24-24"/>') },
  { tone: 'pd', bg: bannerPick, tag: 'Pague no PIX', l1: `${Math.round(STORE.pixDiscount * 100)}% de desconto`, l2: 'em todo o site', text: 'Desconto à vista no PIX ou depósito, em qualquer peça e sem valor mínimo.', cta: 'Aproveitar agora', to: '/catalogo', s1: 'Desconto', s2: `${Math.round(STORE.pixDiscount * 100)}%`, s3: 'NO PIX', art: ART('<path d="M150 50 50 150l100 100 100-100z"/><path d="m110 150 40-40 40 40-40 40z"/>') }
]
const dbBanners = ref([])
const total = computed(() => dbBanners.value.length || promos.length)
const DUR = 5500, cur = ref(0), pause = ref(false); let t, ts = 0
const go = i => { cur.value = (i + total.value) % total.value }
const swipe = x => { if (Math.abs(x - ts) > 40) go(cur.value + (x < ts ? 1 : -1)) }
const scroll = d => rail.value?.scrollBy({ left: d * rail.value.clientWidth * 0.8, behavior: 'smooth' })
const find = () => router.push({ path: '/catalogo', query: Object.fromEntries(Object.entries({ maker: fMaker.value, category: fCat.value, search: fQ.value.trim() }).filter(([, v]) => v)) })

onMounted(async () => {
  t = setInterval(() => { if (!pause.value && !document.hidden) go(cur.value + 1) }, DUR)
  try {
    const [f, l, c, bn] = await Promise.all([listProducts({ featured: 1 }), listProducts({ sort: 'newest' }), listCategories(), listBanners()])
    dbBanners.value = bn
    featured.value = f.results; latest.value = l.results.slice(0, 8); cats.value = c
  } catch (e) { console.error(e) } finally { loading.value = false }
})
onBeforeUnmount(() => clearInterval(t))
</script>

<style scoped>
.bn{position:relative;overflow:hidden;background:#06140c}
.bn-track{display:flex;transition:transform .8s var(--ease);will-change:transform}
.bn-slide{flex:0 0 100%;display:block;text-decoration:none;position:relative;overflow:hidden}
.bn-slide.img img{display:block;width:100%;height:auto;aspect-ratio:1920/520;object-fit:cover}
.promo{height:clamp(340px,33.4vw,640px)}
.promo.g{background:radial-gradient(70% 140% at 85% 30%,#00d672 0,#00a859 35%,#00602f 75%,#003a1d 100%);color:#fff}
.promo.y{background:radial-gradient(70% 140% at 85% 30%,#fff0a0 0,#ffd31a 35%,#ffb800 80%);color:#1a1200}
.promo.d{background:radial-gradient(70% 140% at 85% 30%,#1d4d33 0,#0d2418 50%,#050b07 100%);color:#fff}
.promo.r{background:radial-gradient(70% 140% at 85% 30%,#2a2f36 0,#15181c 60%,#08090a 100%);color:#fff}
.promo.photo{background:#e4e3e3 center right/cover no-repeat;color:#0f1720}.promo.photo::before{display:none}.promo.photo .bn-in{grid-template-columns:1fr}.promo.photo .bn-cta{background:var(--g);color:#fff}.promo.photo .bn-tx p{opacity:.75}
.promo.pd{background:#141821 center right/cover no-repeat;color:#fff}.promo.pd::before{display:none}.promo.pd .bn-in{grid-template-columns:1fr auto 1fr}.promo.pd .bn-cta{background:var(--y);color:#1a1200}.promo.pd .bn-art{display:none}
.promo::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(255,255,255,.05) 46px 92px);pointer-events:none}
.bn-in{position:relative;height:100%;display:grid;grid-template-columns:1.25fr auto .8fr;align-items:center;gap:30px}
.bn-tx{position:relative;z-index:2}
.bn-tag{display:inline-block;padding:7px 14px;border-radius:8px;background:var(--y);color:#1a1200;font-size:.78rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase;transform:skew(-8deg)}
.promo.y .bn-tag{background:#0f1720;color:#fff}
.bn-tx h2{margin:16px 0 10px;line-height:.98;letter-spacing:-.035em;font-weight:900;text-transform:uppercase}
.bn-tx h2 span{display:block;font-size:clamp(1.9rem,4.2vw,3.8rem)}
.bn-tx h2 b{display:block;font-size:clamp(1.3rem,2.6vw,2.3rem);font-weight:800;opacity:.92}
.bn-tx p{max-width:44ch;opacity:.85;font-size:clamp(.9rem,1.2vw,1.05rem)}
.bn-cta{display:inline-flex;align-items:center;gap:10px;margin-top:20px;height:50px;padding:0 24px;border-radius:12px;background:#fff;color:#0f1720;font-weight:800;box-shadow:0 14px 30px -12px rgba(0,0,0,.5);transition:transform .3s var(--ease)}
.promo.y .bn-cta{background:#0f1720;color:#fff}
.bn-cta svg{width:18px;height:18px}
.bn-slide:hover .bn-cta{transform:translateX(4px)}
.bn-seal{position:relative;z-index:2;display:grid;place-items:center;align-content:center;width:clamp(150px,15vw,210px);aspect-ratio:1;border-radius:50%;background:var(--red);color:#fff;text-align:center;box-shadow:0 0 0 10px rgba(255,255,255,.12),0 30px 60px -20px rgba(0,0,0,.6);transform:rotate(-10deg);animation:seal 3s ease-in-out infinite}
.promo.y .bn-seal{background:#0f1720}
.bn-seal small{font-size:.8rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;opacity:.9}
.bn-seal strong{font-size:clamp(2.8rem,5vw,4.4rem);font-weight:900;line-height:.9;letter-spacing:-.04em}
.bn-seal em{font-style:normal;font-weight:900;font-size:1rem;letter-spacing:.12em}
@keyframes seal{50%{transform:rotate(-6deg) scale(1.05)}}
.bn-art{justify-self:end;width:min(300px,100%);opacity:.22}
.bn-art :deep(svg){width:100%;height:auto}
.bn-arr{position:absolute;top:50%;transform:translateY(-50%);width:46px;height:46px;border-radius:50%;border:0;background:rgba(255,255,255,.92);color:#0f1720;font-size:1.6rem;cursor:pointer;box-shadow:0 8px 20px -6px rgba(0,0,0,.4);opacity:0;transition:opacity .3s}
.bn:hover .bn-arr{opacity:1}.bn-arr.l{left:18px}.bn-arr.r{right:18px}
.bn-dots{position:absolute;left:0;right:0;bottom:16px;display:flex;justify-content:center;gap:8px}
.bn-dots button{width:34px;height:5px;border:0;border-radius:4px;background:rgba(255,255,255,.4);cursor:pointer;overflow:hidden;padding:0}
.bn-dots i{display:block;height:100%;width:0;background:#fff}
.bn-dots button.on i{animation:fill linear forwards;width:0}
.bn-dots button.on{background:rgba(255,255,255,.55)}
@keyframes fill{to{width:100%}}
.finder{position:relative;z-index:3;display:grid;grid-template-columns:auto 1fr 1fr 1.4fr auto;gap:14px;align-items:end;padding:18px 20px;margin-top:-34px}
.fd-t{display:flex;flex-direction:column;align-self:center;padding-right:6px}
.fd-t b{font-size:1.05rem;color:var(--ink);font-weight:800}.fd-t small{color:var(--ink-2);font-size:.8rem}
.perks{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:22px}
.perk{display:flex;align-items:center;gap:13px;padding:16px 18px;background:var(--card);border:1px solid var(--line);border-radius:var(--r)}
.perk span{display:grid;place-items:center;width:44px;height:44px;border-radius:12px;background:var(--g-bg);color:var(--g-d);flex:none}
.perk span :deep(svg){width:23px;height:23px}
.perk strong{display:block;font-size:.92rem;color:var(--ink)}.perk small{color:var(--ink-2);font-size:.8rem}
.cats{display:grid;grid-template-columns:repeat(8,1fr);gap:12px}
.cat{display:flex;flex-direction:column;align-items:center;gap:10px;padding:20px 8px;background:var(--card);border:1px solid var(--line);border-radius:var(--r);text-decoration:none;color:var(--ink);text-align:center;transition:transform .3s var(--ease),border-color .3s,box-shadow .3s}
.cat:hover{transform:translateY(-4px);border-color:var(--g);box-shadow:var(--sh-h)}
.cat-ic{display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:var(--g-bg);color:var(--g-d);transition:background .3s,color .3s}
.cat:hover .cat-ic{background:var(--g);color:#fff}
.cat-ic :deep(svg){width:28px;height:28px;transition:transform .5s var(--ease)}
.cat{position:relative;overflow:hidden}
.cat::after{content:"";position:absolute;inset:auto 0 0;height:3px;background:var(--g);transform:scaleX(0);transition:transform .4s var(--ease)}
.cat:hover::after{transform:none}
.cat small{font-size:.72rem;font-weight:700;color:var(--g-d);opacity:0;transform:translateY(6px);transition:opacity .3s,transform .3s var(--ease);margin-top:-4px}
.cat:hover small{opacity:1;transform:none}
.cat:hover .cat-ic{transform:scale(1.08);box-shadow:0 0 0 6px var(--g-bg)}
.cat-ic{transition:background .3s,color .3s,transform .4s var(--ease),box-shadow .4s}
.a-turbo:hover .cat-ic :deep(svg),.a-gear:hover .cat-ic :deep(svg){animation:spin 1.1s linear infinite}
.a-brake:hover .cat-ic :deep(svg){animation:spin .7s cubic-bezier(.3,0,.2,1) 1}
.a-engine:hover .cat-ic :deep(svg){animation:shake .25s linear infinite}
.a-fuel:hover .cat-ic :deep(svg),.a-drop:hover .cat-ic :deep(svg){animation:drip .9s var(--ease) infinite}
.a-spring:hover .cat-ic :deep(svg){animation:boing .6s var(--ease) infinite}
.a-bolt:hover .cat-ic :deep(svg){animation:zap .5s steps(2) infinite}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes shake{25%{transform:translate(-1px,1px) rotate(-3deg)}75%{transform:translate(1px,-1px) rotate(3deg)}}
@keyframes drip{0%{transform:translateY(-4px) scale(.9)}50%{transform:translateY(2px) scale(1.05,.95)}100%{transform:translateY(-4px) scale(.9)}}
@keyframes boing{0%,100%{transform:scaleY(1)}40%{transform:scaleY(.72)}70%{transform:scaleY(1.12)}}
@keyframes zap{0%{opacity:1;transform:scale(1.1)}100%{opacity:.35;transform:scale(.95)}}
@media (prefers-reduced-motion:reduce){.cat-ic :deep(svg){animation:none!important}}
.cat b{font-size:.82rem;font-weight:700;line-height:1.25}
.deals{background:linear-gradient(180deg,transparent,rgba(0,168,89,.06) 30%,rgba(0,168,89,.06) 70%,transparent)}
.deal-h{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;padding:22px 26px;margin-bottom:22px;border-radius:var(--r-lg);background:linear-gradient(110deg,#003a1d 0%,#00783f 55%,#00a859 100%);color:#fff;position:relative;overflow:hidden}
.deal-h::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 40px,rgba(255,255,255,.05) 40px 80px)}
.dh-l,.dh-r{position:relative;display:flex;align-items:center;gap:16px}
.dh-ic{display:grid;place-items:center;width:54px;height:54px;border-radius:16px;background:var(--y);color:#1a1200;flex:none;animation:pulse 2s ease-in-out infinite;box-shadow:0 0 0 0 rgba(255,196,0,.6)}
.dh-ic svg{width:28px;height:28px}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(255,196,0,.55)}70%{box-shadow:0 0 0 14px rgba(255,196,0,0)}100%{box-shadow:0 0 0 0 rgba(255,196,0,0)}}
.dh-k{font-size:.72rem;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:var(--y)}
.deal-h h2{font-size:clamp(1.4rem,2.4vw,2rem);font-weight:900;letter-spacing:-.02em;line-height:1.1}
.deal-h p{opacity:.82;font-size:.92rem;margin-top:2px}
.dh-pix{padding:8px 14px;border-radius:999px;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);font-size:.85rem;white-space:nowrap}
.dh-pix b{color:var(--y)}
.dh-btn{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 18px;border-radius:12px;background:#fff;color:var(--g-dd);font-weight:800;text-decoration:none;white-space:nowrap;transition:transform .3s var(--ease)}
.dh-btn svg{width:17px;height:17px}.dh-btn:hover{transform:translateX(3px)}
@media (max-width:700px){.deal-h{padding:18px}.dh-r{width:100%;justify-content:space-between}.dh-ic{width:44px;height:44px}}
.rail{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 4*18px)/5);gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 14px}
.rail::-webkit-scrollbar{display:none}
.rail>*{scroll-snap-align:start}
.rail-sk{aspect-ratio:.62}
.rail-nav{display:flex;justify-content:flex-end;gap:8px}
.rail-nav button{width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:1.4rem;cursor:pointer;transition:background .2s}
.rail-nav button:hover{background:var(--g);color:#fff;border-color:var(--g)}
.trust{margin:14px auto}
.trust-in{display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:center;padding:44px 48px;border-radius:var(--r-lg);background:radial-gradient(100% 140% at 0 0,#0a2e1b,#06140c);color:#fff}
.trust h2{font-size:clamp(1.5rem,2.6vw,2.2rem);font-weight:800;letter-spacing:-.02em;margin:14px 0 10px;line-height:1.1}
.trust p{opacity:.75}
.trust .chip{background:rgba(0,168,89,.2);color:#7dffb7}
.trust ul{list-style:none;display:grid;gap:12px}
.trust li{display:flex;align-items:center;gap:12px;padding:14px 16px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);font-weight:600}
.trust li svg{width:20px;height:20px;color:#2ee88a;flex:none}
.help{margin:20px auto 60px}
.help-in{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:30px 36px;border-radius:var(--r-lg);background:var(--card);border:1px solid var(--line)}
.help h2{font-size:1.4rem;font-weight:800;color:var(--ink)}.help p{color:var(--ink-2)}
@media (max-width:1100px){.finder{grid-template-columns:1fr 1fr}.fd-t,.finder .grow{grid-column:1/-1}.bn-art{display:none}.bn-in{grid-template-columns:1fr auto}.cats{grid-template-columns:repeat(4,1fr)}.rail{grid-auto-columns:calc((100% - 2*18px)/3)}.perks{grid-template-columns:repeat(2,1fr)}}
@media (max-width:700px){.promo.pd .bn-in{grid-template-columns:1fr}.promo.pd{background-position:78% center;box-shadow:inset 0 0 0 2000px rgba(10,12,16,.45)}.promo.photo{background-position:72% center;box-shadow:inset 0 0 0 2000px rgba(236,236,236,.5)}.promo{height:auto;padding:34px 0 54px}.bn-in{grid-template-columns:1fr}.bn-seal{position:absolute;right:8px;top:-8px;width:104px}.bn-seal strong{font-size:2.2rem}.bn-seal small,.bn-seal em{font-size:.62rem}.bn-tx h2 span{max-width:9ch}.bn-arr{display:none}.finder{grid-template-columns:1fr;margin-top:-24px}.finder .btn{width:100%}.cats{grid-template-columns:repeat(4,1fr);gap:8px}.cat{padding:14px 4px}.cat-ic{width:46px;height:46px}.cat b{font-size:.7rem}.rail{grid-auto-columns:72%}.trust-in{grid-template-columns:1fr;padding:30px 22px;gap:22px}.help-in{flex-direction:column;align-items:flex-start;padding:24px}.perk{padding:12px}.perk span{width:38px;height:38px}}

/* ===== Carrossel de categorias ===== */
.cc-nav{display:flex;gap:8px}.cc-nav button{width:40px;height:40px;border-radius:50%;border:1px solid var(--line);background:var(--card);font-size:1.3rem;cursor:pointer;transition:.2s}
.cc-nav button:hover{background:var(--g);border-color:var(--g);color:#fff}
.cc-rail{display:grid;grid-auto-flow:column;grid-auto-columns:calc((100% - 3*18px)/4);gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 14px;scrollbar-width:none}
.cc-rail::-webkit-scrollbar{display:none}
.cc{position:relative;aspect-ratio:1/1;border-radius:18px;overflow:hidden;scroll-snap-align:start;background:linear-gradient(150deg,#123524,#0b1a12);color:#fff;isolation:isolate;box-shadow:0 10px 30px -18px rgba(0,0,0,.5)}
.cc img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#f3f5f4;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.cc::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(6,18,12,.82) 0%,rgba(6,18,12,.15) 42%,rgba(6,18,12,0) 60%,rgba(6,18,12,.35) 100%)}
.cc-ic{position:absolute;inset:0;display:grid;place-items:center;color:#2ee88a;opacity:.9}
.cc-ic :deep(svg){width:42%;height:42%;stroke-width:1.1;transition:transform .8s cubic-bezier(.2,.7,.2,1)}
.cc.noimg::after{content:"";position:absolute;inset:-40%;background:radial-gradient(circle at 70% 70%,rgba(0,168,89,.35),transparent 55%);z-index:0}
.cc-t{position:absolute;top:18px;left:18px;right:18px;z-index:2}
.cc-t b{display:block;font-size:1.25rem;font-weight:800;letter-spacing:-.01em}.cc-t small{font-size:.82rem;font-weight:600;opacity:.9}
.cc-go{position:absolute;right:16px;bottom:16px;z-index:2;display:grid;place-items:center;width:46px;height:46px;border-radius:50%;background:#fff;color:#0b1a12;transition:transform .35s,background .35s,color .35s}
.cc-go svg{width:20px;height:20px}
.cc:hover img,.cc:hover .cc-ic :deep(svg){transform:scale(1.08)}
.cc:hover .cc-go{background:var(--g);color:#fff;transform:translateX(4px)}

/* ===== Mosaico ===== */
.bento-sec{background:#0b1a12;color:#fff;padding:64px 0;margin:40px 0}
.bento-h{margin-bottom:26px}.bento-h .chip{background:rgba(0,168,89,.2);color:#7dffb7}
.bento-h h2{font-size:clamp(1.5rem,2.6vw,2.3rem);font-weight:800;letter-spacing:-.02em;margin-top:12px;max-width:720px;line-height:1.15}
.bento{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:240px 240px;gap:22px}
.bt{position:relative;border-radius:18px;overflow:hidden;color:#fff;isolation:isolate;display:block}
.bt img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.2,.7,.2,1)}
.bt::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,rgba(0,0,0,.72),rgba(0,0,0,0) 55%)}
.bt-a::before{background:linear-gradient(180deg,rgba(0,0,0,.7),rgba(0,0,0,.05) 45%,rgba(0,0,0,.5))}
.bt-t{position:absolute;left:22px;right:22px;bottom:20px;z-index:2}
.bt-a .bt-t{top:26px;bottom:auto}
.bt h3{font-size:clamp(1.05rem,1.6vw,1.45rem);font-weight:800;letter-spacing:-.01em;line-height:1.2}
.bt-a h3{font-size:clamp(1.4rem,2.2vw,2rem)}.bt p{margin-top:8px;font-size:.9rem;opacity:.9;max-width:320px}
.bt-a{grid-row:1/3}.bt-b{grid-column:2/4}
.bt::after{content:"";position:absolute;inset:0;z-index:3;border-radius:inherit;box-shadow:inset 0 0 0 0 rgba(46,232,138,0);transition:box-shadow .4s}
.bt:hover img{transform:scale(1.07)}.bt:hover::after{box-shadow:inset 0 0 0 2px rgba(46,232,138,.7)}
@media (max-width:1000px){.cc-rail{grid-auto-columns:calc((100% - 18px)/2.3)}.bento{grid-template-columns:1fr 1fr;grid-template-rows:300px 200px 200px}.bt-a{grid-row:auto;grid-column:1/3}.bt-b{grid-column:1/3}}
@media (max-width:560px){.cc-rail{grid-auto-columns:72%}.bento{grid-template-columns:1fr;grid-template-rows:300px 210px 210px 210px;gap:16px}.bt-a,.bt-b{grid-column:auto;grid-row:auto}}
.cc{background:linear-gradient(160deg,#f6f9f7,#e2ebe5);color:#0b1a12;border:1px solid var(--line)}
.cc img{inset:28% 8% 6% 8%;width:84%;height:66%;object-fit:contain;background:none;mix-blend-mode:multiply}
.cc::before{display:none}
.cc.noimg::after{background:radial-gradient(circle at 60% 70%,rgba(0,168,89,.16),transparent 55%)}
.cc-ic{top:22%;color:var(--g)}.cc-t small{color:var(--ink-2)}
.cc-go{background:#0b1a12;color:#fff}
.cc:hover{border-color:var(--g)}
</style>
