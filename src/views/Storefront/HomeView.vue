<template>
  <div class="home">
    <!-- Banners promocionais -->
    <section ref="hero" class="bn" @mouseenter="pause = true" @mouseleave="pause = false; hero.style.setProperty('--mx', 0); hero.style.setProperty('--my', 0)" @mousemove="tilt" aria-roledescription="carrossel" aria-label="Promoções">
      <div class="bn-track" :style="`transform:translateX(${-cur * 100}%)`" @touchstart.passive="ts = $event.touches[0].clientX" @touchend.passive="swipe($event.changedTouches[0].clientX)">
        <!-- banners cadastrados no painel (imagem) -->
        <RouterLink v-for="b in dbBanners" :key="'db' + b.id" :to="b.link || '/catalogo'" class="bn-slide img" :class="{ 'has-m': b.image_mobile }" :aria-label="b.title">
          <picture><source v-if="b.image_mobile" media="(max-width:700px)" :srcset="b.image_mobile"><img :src="b.image_desktop" :alt="b.title"></picture>
        </RouterLink>
        <!-- banners padrão da loja (hero) -->
        <RouterLink v-for="(b, i) in dbBanners.length ? [] : HERO" :key="b.k" :to="b.to" class="bn-slide hx" :class="['hxs-' + b.k, { on: cur === i }]">
          <div class="hx-bg">
            <img v-if="b.bg" :src="b.bg" alt="" class="hx-photo" :class="b.fit" :loading="i ? 'lazy' : 'eager'" :fetchpriority="i ? null : 'high'">
          </div>
          <span class="hx-grid" aria-hidden="true"></span>
          <span class="hx-sweep" aria-hidden="true"></span>
          <span class="hx-big" aria-hidden="true">{{ b.big }}</span>
          <div class="wrap hx-in">
            <div class="hx-tx">
              <span class="hx-tag"><i></i>{{ b.tag }}</span>
              <h2><span>{{ b.l1 }}</span><b>{{ b.l2 }}</b></h2>
              <p>{{ b.text }}</p>
              <div class="hx-ctas">
                <span class="hx-cta">{{ b.cta }}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
                <span v-if="b.cta2" class="hx-cta2">{{ b.cta2 }}</span>
              </div>
              <ul v-if="b.proofs" class="hx-proofs"><li v-for="pf in b.proofs" :key="pf"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>{{ pf }}</li></ul>
            </div>
            <div class="hx-art" aria-hidden="true">
              <template v-if="b.k === 'parts'">
                <img v-for="(pt, j) in PARTS" :key="pt" :src="pt" alt="" class="hx-part" :class="'p' + j" loading="lazy">
                <span class="hx-orb"></span>
              </template>
              <div v-else-if="b.k === 'pix'" class="hx-seal"><small>Pagando no</small><strong>PIX</strong><em>{{ pct }}% OFF</em></div>
              <div v-else-if="b.k === 'game'" class="hx-game"><img :src="jogoCapaSm" alt="" loading="lazy"><span class="hx-game-b">ATÉ 10% OFF</span></div>
              <div v-else-if="b.k === 'truck'" class="hx-badge"><b>{{ STORE.warrantyMonths }}</b><span>meses de<br>garantia</span></div>
            </div>
          </div>
        </RouterLink>
      </div>
      <button class="bn-arr l" aria-label="Banner anterior" @click="go(cur - 1)">‹</button>
      <button class="bn-arr r" aria-label="Próximo banner" @click="go(cur + 1)">›</button>
      <div class="bn-dots"><button v-for="n in total" :key="n" :class="{ on: n - 1 === cur }" :aria-label="`Banner ${n}`" @click="go(n - 1)"><i :style="n - 1 === cur && !pause ? `animation-duration:${DUR}ms` : ''"></i></button></div>
    </section>

    <!-- Busca por veículo -->
    <section class="wrap vf-sec"><VehicleFinder /></section>

    <!-- Benefícios -->
    <section class="perks wrap">
      <div v-for="(b, i) in perks" :key="b.t" class="perk" v-reveal="i"><span v-html="b.i"></span><div><strong>{{ b.t }}</strong><small>{{ b.d }}</small></div></div>
    </section>

    <!-- Mais vendidos -->
    <section class="sec wrap top-sec">
      <div class="sec-h" v-reveal><div><span class="top-k">🔥 {{ realTop ? 'Os favoritos dos clientes' : 'Selecionados pela DLS' }}</span><h2>{{ realTop ? 'Mais vendidos' : 'Peças em destaque' }}</h2><p>{{ realTop ? 'As peças que mais saíram do nosso estoque nos últimos meses' : 'Peças revisadas, com garantia e nota fiscal' }}</p></div><RouterLink to="/catalogo">Ver todas</RouterLink></div>
      <div class="grid-p">
        <template v-if="loading"><div v-for="n in 4" :key="n" class="skel" style="aspect-ratio:.62"></div></template>
        <div v-for="(p, i) in top" v-else :key="p.id" class="top-i" v-reveal="i % 4">
          <span v-if="p.sold" class="top-rk" :class="'r' + (i + 1)">#{{ i + 1 }}</span>
          <ProductCard :product="p" />
        </div>
      </div>
    </section>

    <!-- Jogo -->
    <section class="wrap">
      <RouterLink to="/jogo" class="gp" v-reveal>
        <div class="gp-t">
          <span class="gp-k"><i></i>Novo · Jogue e ganhe</span>
          <h2><em>DLS</em> Hill Climb</h2>
          <p>Suba o morro com a picape da DLS. <b>Quanto mais longe você chegar, maior o desconto</b>, que vale de verdade na loja.</p>
          <div class="gp-tiers"><span v-for="t in [[200, 3], [500, 5], [1000, 8], [2000, 10]]" :key="t[0]"><b>{{ t[1] }}%</b>{{ t[0] }} m</span></div>
          <span class="gp-btn"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Jogar agora</span>
        </div>
        <div class="gp-art"><img :src="jogoCapa" :srcset="`${jogoCapaSm} 800w, ${jogoCapa} 1600w`" sizes="(max-width: 800px) 90vw, 560px" alt="Picape verde subindo o morro no jogo DLS Hill Climb" width="1600" height="900" loading="lazy" decoding="async"></div>
      </RouterLink>
    </section>

    <!-- Galeria de veículos -->
    <section class="fleet wrap">
      <div class="sec-h" v-reveal><div><h2>Feito para quem roda pesado</h2><p>Peças para manter caminhões e picapes na estrada, na terra e no trabalho</p></div></div>
      <div class="fl" @mouseleave="flA = 0">
        <RouterLink v-for="(c, i) in FLEET" :key="i" to="/catalogo" class="fl-i" :class="{ on: flA === i }" v-reveal="i" @mouseenter="flA = i" @focus="flA = i">
          <img :src="c.img" :alt="c.t" loading="lazy" decoding="async">
          <div class="fl-t"><span class="fl-n">0{{ i + 1 }}</span><h3>{{ c.t }}</h3><p>{{ c.d }}</p><span class="fl-go">Ver peças <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span></div>
        </RouterLink>
      </div>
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

    <!-- Depoimentos -->
    <section v-if="reviews.length" class="tst">
      <div class="wrap tst-h" v-reveal>
        <div><span class="chip">Quem compra, recomenda</span><h2>O que nossos clientes dizem</h2></div>
        <div class="tst-score"><b>{{ avg.toFixed(1).replace('.', ',') }}</b><div><span class="stars">{{ '★'.repeat(Math.round(avg)) }}</span><small>{{ reviews.length }} avaliação{{ reviews.length > 1 ? 'ões' : '' }} de clientes</small></div></div>
      </div>
      <div v-if="reviews.length >= 4" class="mq" v-reveal>
        <div v-for="(row, r) in rows" :key="r" class="mq-row" :class="{ rev: r === 1 }">
          <div class="mq-track" :style="{ '--dur': Math.max(30, row.length * 9) + 's' }">
            <template v-for="k in 2" :key="k">
              <article v-for="t in row" :key="k + '-' + t.id" class="tc" :aria-hidden="k === 2 ? 'true' : null">
                <span class="tc-q" aria-hidden="true">“</span>
                <div class="stars">{{ '★'.repeat(t.rating) }}</div>
                <p>{{ t.text }}</p>
                <div class="tc-who"><img v-if="t.photo_url" :src="t.photo_url" alt="" loading="lazy"><span v-else class="av">{{ ini(t.name) }}</span><div><b>{{ t.name }}</b><small>{{ [t.vehicle, t.city].filter(Boolean).join(' · ') }}</small></div></div>
              </article>
            </template>
          </div>
        </div>
      </div>
      <div v-else class="wrap tst-grid">
        <article v-for="(t, i) in reviews" :key="t.id" class="tc" v-reveal="i">
          <span class="tc-q" aria-hidden="true">“</span><div class="stars">{{ '★'.repeat(t.rating) }}</div><p>{{ t.text }}</p>
          <div class="tc-who"><img v-if="t.photo_url" :src="t.photo_url" alt="" loading="lazy"><span v-else class="av">{{ ini(t.name) }}</span><div><b>{{ t.name }}</b><small>{{ [t.vehicle, t.city].filter(Boolean).join(' · ') }}</small></div></div>
        </article>
      </div>
    </section>

    <!-- FAQ -->
    <section class="faq wrap">
      <div class="faq-l" v-reveal>
        <span class="chip">Dúvidas frequentes</span>
        <h2>Tudo o que você precisa saber antes de comprar</h2>
        <p>Não encontrou sua resposta? Nossa equipe responde rápido no WhatsApp.</p>
        <div class="faq-cta">
          <div class="pulse-dot" aria-hidden="true"></div>
          <div><b>Atendimento especializado em diesel</b><small>Envie o modelo e o ano do veículo que a gente confirma a peça.</small></div>
          <a v-if="wa" :href="wa" target="_blank" rel="noopener" class="btn btn-wa"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z"/></svg>Falar no WhatsApp</a>
        </div>
      </div>
      <div class="faq-r">
        <div v-for="(q, i) in FAQ" :key="i" class="qa" :class="{ open: openQ === i }" v-reveal="i % 4">
          <button :id="'q' + i" :aria-expanded="openQ === i" :aria-controls="'a' + i" @click="openQ = openQ === i ? -1 : i">
            <span class="qa-n">{{ String(i + 1).padStart(2, '0') }}</span><span class="qa-t">{{ q.q }}</span><span class="qa-x" aria-hidden="true"></span>
          </button>
          <div :id="'a' + i" class="qa-a" role="region" :aria-labelledby="'q' + i"><div><p>{{ q.a }}</p></div></div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import VehicleFinder from '../../components/storefront/VehicleFinder.vue'
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '../../components/storefront/ProductCard.vue'
import { listProducts, listCategories, listBanners, listTestimonials, listBestSellers } from '../../services/supabase'
import { STORE, waLink, WA_HELLO } from '../../lib/store'
import bannerCapo from '../../assets/banner-capo.webp'
import bannerDif from '../../assets/banner-diferencial.webp'
import bannerPick from '../../assets/banner-pickup.webp'
import jogoCapa from '../../assets/jogo-capa.webp'
import jogoCapaSm from '../../assets/jogo-capa-sm.webp'
import fr1 from '../../assets/frota-1.webp'
import fr2 from '../../assets/frota-2.webp'
import fr3 from '../../assets/frota-3.webp'
import fr4 from '../../assets/frota-4.webp'
const FLEET = [
  { img: fr1, t: 'Linha pesada', d: 'Caminhões e cavalos mecânicos que não podem parar.' },
  { img: fr2, t: 'Picapes', d: 'Força e desempenho para o trabalho e a estrada.' },
  { img: fr3, t: 'Off-road', d: 'Suspensão, turbo e motor para encarar a terra.' },
  { img: fr4, t: 'Utilitários', d: 'Peças revisadas, com nota fiscal e garantia.' }
]
const flA = ref(0)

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
const CAT_IMG = { turbo: IMG('turbina'), 'injecao-diesel': IMG('bico-injetor'), motor: IMG('filtro-oleo'), arrefecimento: IMG('intercooler'), filtros: IMG('filtro-ar'), cambio: IMG('cat2-cambio'), suspensao: IMG('cat2-suspensao'), freios: IMG('cat2-freios'), eletrica: IMG('cat2-eletrica') }
const CAT_SUB = { motor: 'que mantêm o motor rodando', 'injecao-diesel': 'bicos, bombas e common rail', turbo: 'turbinas e componentes', cambio: 'que aguentam o trabalho pesado', suspensao: 'para rodar firme na estrada', freios: 'segurança em cada parada', eletrica: 'sensores, motores e chicotes', arrefecimento: 'intercoolers e radiadores' }
const catRail = ref(null)
const slide = (el, d) => el?.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' })
const reviews = ref([]), openQ = ref(0), top = ref([]), realTop = ref(false)
const avg = computed(() => reviews.value.reduce((s, t) => s + t.rating, 0) / (reviews.value.length || 1))
const rows = computed(() => { const a = reviews.value; const h = Math.ceil(a.length / 2); return a.length >= 8 ? [a.slice(0, h), a.slice(h)] : [a] })
const ini = n => String(n || '?').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()
const pct = Math.round(STORE.pixDiscount * 100)
const FAQ = [
  { q: 'Como sei se a peça serve no meu veículo?', a: 'Use a busca "Qual é o seu veículo?" no topo da página: escolha montadora, modelo e ano e mostramos só as peças compatíveis. Cada produto também traz o código OEM e a tabela de compatibilidade. Se ficar qualquer dúvida, mande o modelo e o ano no WhatsApp que nossa equipe confirma antes da compra.' },
  { q: 'As peças são novas ou usadas?', a: 'Trabalhamos com peças novas e usadas revisadas. A condição aparece em destaque em cada produto. As usadas são conferidas uma a uma antes do envio.' },
  { q: 'As peças têm garantia?', a: `Sim. Todas as peças têm ${STORE.warrantyMonths} meses de garantia e saem com lacre de segurança. Basta guardar a nota fiscal e manter o lacre intacto.` },
  { q: 'Vocês emitem nota fiscal?', a: 'Sim, todos os pedidos saem com nota fiscal.' },
  { q: 'Quais são as formas de pagamento?', a: `PIX e depósito com ${pct}% de desconto, cartão de crédito em até ${STORE.maxInstallments}x sem juros (parcela mínima de R$ ${STORE.minInstallment}) e boleto. O pagamento com cartão é feito aqui mesmo no site, processado com segurança pelo Asaas.` },
  { q: 'Em quanto tempo o pagamento é confirmado?', a: 'PIX e cartão são confirmados na hora. Boleto leva até 3 dias úteis para compensar. Assim que o pagamento é confirmado, começamos a separar o seu pedido.' },
  { q: 'Como funciona o frete?', a: 'Enviamos para todo o Brasil com embalagem reforçada. O valor e o prazo do frete aparecem no checkout assim que você informa o CEP. Se a sua região ainda não tiver tabela, nossa equipe informa o frete antes do envio.' },
  { q: 'Posso desistir da compra?', a: 'Sim. Pelo Código de Defesa do Consumidor, compras feitas pela internet podem ser canceladas em até 7 dias após o recebimento. Fale com a gente pelo WhatsApp para iniciar a devolução.' },
  { q: 'É seguro comprar no site?', a: 'Sim. O site é protegido com criptografia (SSL) e os pagamentos são processados pelo Asaas, instituição de pagamento autorizada. Os dados do seu cartão vão direto para o Asaas e não ficam salvos na loja.' }
]
// SEO: perguntas frequentes para o Google
function faqSchema() {
  if (document.getElementById('faq-ld')) return
  const el = document.createElement('script'); el.type = 'application/ld+json'; el.id = 'faq-ld'
  el.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })
  document.head.appendChild(el)
}
const trust = ['Peças conferidas antes do envio', 'Nota fiscal em todos os pedidos', 'Lacre de segurança e garantia', 'Atendimento especializado em diesel']
const ART = d => `<svg viewBox="0 0 300 300" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const HERO = [
  { k: 'truck', bg: fr1, fit: 'side', big: 'DIESEL', tag: 'Linha pesada · Diesel', l1: 'Peças diesel', l2: 'com procedência', text: 'Turbinas, bicos injetores, bombas, câmbio e muito mais. Revisadas, com nota fiscal e garantia.', cta: 'Ver catálogo', cta2: 'Buscar pelo meu veículo', to: '/catalogo', proofs: ['Nota fiscal', 'Garantia com lacre', 'Envio para todo o Brasil'] },
  { k: 'parts', big: 'PEÇAS', tag: 'Todas as categorias', l1: 'Câmbio, suspensão,', l2: 'freios e elétrica', text: 'Encontre a peça certa para o seu caminhão ou picape, conferida uma a uma antes do envio.', cta: 'Explorar categorias', to: '/catalogo' },
  { k: 'pix', bg: bannerPick, fit: 'full', big: 'PIX', tag: 'Pague no PIX', l1: `${Math.round(STORE.pixDiscount * 100)}% OFF`, l2: 'em todo o site', text: `Desconto à vista no PIX ou depósito em qualquer peça. Ou parcele em até ${STORE.maxInstallments}x sem juros no cartão.`, cta: 'Aproveitar agora', to: '/catalogo' },
  { k: 'game', big: 'GAME', tag: 'Novo · Jogue e ganhe', l1: 'Ganhe até', l2: '10% de desconto', text: 'Suba o morro com a picape da DLS. Quanto mais longe você chegar, maior o desconto na loja.', cta: 'Jogar agora', to: '/jogo' }
]
const PARTS = ['cambio', 'freios', 'suspensao', 'eletrica'].map(n => `${import.meta.env.BASE_URL}hero/${n}.webp`)
const hero = ref(null)
const tilt = e => { const r = hero.value.getBoundingClientRect(); hero.value.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3)); hero.value.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3)) }
const dbBanners = ref([])
const total = computed(() => dbBanners.value.length || HERO.length)
const DUR = 5500, cur = ref(0), pause = ref(false); let t, ts = 0
const go = i => { cur.value = (i + total.value) % total.value }
const swipe = x => { if (Math.abs(x - ts) > 40) go(cur.value + (x < ts ? 1 : -1)) }
const scroll = d => rail.value?.scrollBy({ left: d * rail.value.clientWidth * 0.8, behavior: 'smooth' })
const find = () => router.push({ path: '/catalogo', query: Object.fromEntries(Object.entries({ maker: fMaker.value, category: fCat.value, search: fQ.value.trim() }).filter(([, v]) => v)) })

onMounted(async () => {
  faqSchema(); listTestimonials().then(r => (reviews.value = r))
  t = setInterval(() => { if (!pause.value && !document.hidden) go(cur.value + 1) }, DUR)
  try {
    const [f, l, c, bn, bs] = await Promise.all([listProducts({ featured: 1 }).catch(() => ({ results: [] })), listProducts({ sort: 'newest' }).catch(() => ({ results: [] })), listCategories(), listBanners(), listBestSellers(10).catch(() => [])])
    dbBanners.value = bn
    // mais vendidos reais; completa com destaques/novidades enquanto houver poucas vendas
    realTop.value = bs.length >= 5
    const seen = new Set(bs.map(p => p.id)), extra = [...f.results, ...l.results].filter(p => !seen.has(p.id) && seen.add(p.id))
    top.value = [...bs, ...extra].slice(0, bs.length > 5 ? 10 : 5)
    featured.value = f.results; latest.value = l.results.slice(0, 8); cats.value = c
  } catch (e) { console.error(e) } finally { loading.value = false }
})
onBeforeUnmount(() => clearInterval(t))
</script>

<style scoped>
.bn{position:relative;overflow:hidden;background:#06140c}
.bn-track{display:flex;transition:transform .8s var(--ease);will-change:transform}
.bn-slide{flex:0 0 100%;display:block;text-decoration:none;position:relative;overflow:hidden}
.bn-slide.img img{display:block;width:100%;height:auto;aspect-ratio:3/1;object-fit:cover}
@media (max-width:700px){.bn-slide.img.has-m img{aspect-ratio:1/1}}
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

/* ===== Depoimentos ===== */
.tst{position:relative;background:radial-gradient(1200px 500px at 15% 0%,rgba(0,168,89,.22),transparent 60%),#0b1a12;color:#fff;padding:72px 0;margin:48px 0;overflow:hidden}
.tst-h{display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;margin-bottom:34px}
.tst .chip{background:rgba(0,168,89,.2);color:#7dffb7}
.tst h2{font-size:clamp(1.6rem,3vw,2.5rem);font-weight:800;letter-spacing:-.02em;margin-top:12px}
.tst-score{display:flex;align-items:center;gap:14px;padding:14px 20px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
.tst-score>b{font-size:2.6rem;font-weight:800;line-height:1}.tst-score small{display:block;font-size:.8rem;opacity:.75}
.stars{color:#ffc53d;letter-spacing:2px;font-size:1rem}
.mq{display:grid;gap:22px;mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,transparent,#000 8%,#000 92%,transparent)}
.mq-track{display:flex;gap:22px;width:max-content;animation:mq var(--dur,40s) linear infinite}
.mq-row.rev .mq-track{animation-direction:reverse}
.mq:hover .mq-track{animation-play-state:paused}
@keyframes mq{to{transform:translateX(calc(-50% - 11px))}}
.tc{position:relative;width:min(380px,82vw);flex:none;padding:26px 24px 22px;border-radius:20px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(6px);display:flex;flex-direction:column;gap:12px;transition:transform .35s,border-color .35s,background .35s}
.tc:hover{transform:translateY(-6px);border-color:rgba(46,232,138,.55);background:linear-gradient(160deg,rgba(0,168,89,.18),rgba(255,255,255,.04))}
.tc-q{position:absolute;top:-8px;right:18px;font:800 5.5rem/1 Georgia,serif;color:#00a859;opacity:.35}
.tc p{font-size:.95rem;line-height:1.6;opacity:.92;flex:1}
.tc-who{display:flex;align-items:center;gap:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.08)}
.tc-who img,.av{width:42px;height:42px;border-radius:50%;object-fit:cover;flex:none}
.av{display:grid;place-items:center;background:linear-gradient(135deg,#00c96b,#00813f);font-weight:800;font-size:.85rem}
.tc-who small{display:block;font-size:.78rem;opacity:.65}
.tst-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:22px}.tst-grid .tc{width:auto}
@media (prefers-reduced-motion:reduce){.mq-track{animation:none;flex-wrap:wrap;width:auto}}

/* ===== FAQ ===== */
.faq{display:grid;grid-template-columns:.85fr 1.15fr;gap:56px;align-items:start;margin:72px auto}
.faq-l{position:sticky;top:110px}
.faq-l h2{font-size:clamp(1.6rem,2.8vw,2.4rem);font-weight:800;letter-spacing:-.02em;line-height:1.12;margin:14px 0 12px}
.faq-l>p{color:var(--ink-2)}
.faq-cta{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center;margin-top:26px;padding:22px;border-radius:18px;background:#0b1a12;color:#fff}
.faq-cta b{display:block}.faq-cta small{opacity:.75;font-size:.85rem}
.faq-cta .btn{grid-column:1/-1;margin-top:12px;justify-content:center}.faq-cta .btn svg{width:20px;height:20px}
.pulse-dot{width:12px;height:12px;border-radius:50%;background:#2ee88a;box-shadow:0 0 0 0 rgba(46,232,138,.6);animation:pd 1.8s infinite}
@keyframes pd{70%{box-shadow:0 0 0 12px rgba(46,232,138,0)}100%{box-shadow:0 0 0 0 rgba(46,232,138,0)}}
.faq-r{display:grid;gap:12px}
.qa{border:1px solid var(--line);border-radius:16px;background:var(--card);transition:border-color .3s,box-shadow .3s,background .3s}
.qa.open{border-color:var(--g);box-shadow:0 14px 34px -20px rgba(0,120,60,.45)}
.qa button{width:100%;display:flex;align-items:center;gap:16px;padding:20px 22px;background:none;border:0;cursor:pointer;text-align:left;font:inherit;color:var(--ink)}
.qa-n{font-size:.78rem;font-weight:800;color:var(--g);font-variant-numeric:tabular-nums}
.qa-t{flex:1;font-weight:700;font-size:1.02rem}
.qa-x{position:relative;width:32px;height:32px;border-radius:50%;background:var(--g-bg);flex:none;transition:background .3s,transform .4s cubic-bezier(.2,.7,.2,1)}
.qa-x::before,.qa-x::after{content:"";position:absolute;left:50%;top:50%;width:12px;height:2px;margin:-1px 0 0 -6px;background:var(--g-d);border-radius:2px;transition:transform .4s cubic-bezier(.2,.7,.2,1),background .3s}
.qa-x::after{transform:rotate(90deg)}
.qa.open .qa-x{background:var(--g);transform:rotate(180deg)}.qa.open .qa-x::before,.qa.open .qa-x::after{background:#fff}.qa.open .qa-x::after{transform:rotate(0)}
.qa-a{display:grid;grid-template-rows:0fr;transition:grid-template-rows .45s cubic-bezier(.2,.7,.2,1)}
.qa.open .qa-a{grid-template-rows:1fr}.qa-a>div{overflow:hidden}
.qa-a p{padding:0 22px 22px 58px;color:var(--ink-2);line-height:1.65}
@media (max-width:900px){.faq{grid-template-columns:1fr;gap:28px}.faq-l{position:static}.qa-a p{padding-left:22px}}

/* ===== Galeria de veículos (expande no hover) ===== */
.fleet{margin-top:56px}
.fl{display:flex;gap:14px;height:min(560px,70vh)}
.fl-i{position:relative;flex:1;min-width:0;border-radius:22px;overflow:hidden;color:#fff;isolation:isolate;transition:flex 0.7s cubic-bezier(.2,.7,.2,1),opacity .7s,transform .7s}
.fl-i.on{flex:2.8}
.fl-i img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.08);transition:transform 1.4s cubic-bezier(.2,.7,.2,1),filter .7s;filter:saturate(.85) brightness(.85)}
.fl-i.on img{transform:scale(1);filter:none}
.fl-i::before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(0deg,rgba(0,0,0,.82) 0%,rgba(0,0,0,.15) 45%,rgba(0,0,0,0) 70%)}
.fl-i::after{content:"";position:absolute;inset:0;z-index:3;border-radius:inherit;box-shadow:inset 0 0 0 0 #2ee88a;transition:box-shadow .5s}
.fl-i.on::after{box-shadow:inset 0 0 0 2px rgba(46,232,138,.75)}
.fl-t{position:absolute;left:22px;right:22px;bottom:22px;z-index:2}
.fl-n{font-size:.8rem;font-weight:800;color:#2ee88a;letter-spacing:.1em}
.fl-t h3{font-size:clamp(1.15rem,1.8vw,1.8rem);font-weight:800;letter-spacing:-.01em;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fl-t p,.fl-go{max-height:0;opacity:0;overflow:hidden;transform:translateY(10px);transition:max-height .6s,opacity .5s,transform .6s cubic-bezier(.2,.7,.2,1)}
.fl-t p{font-size:.95rem;opacity:0;max-width:340px}
.fl-go{display:inline-flex;align-items:center;gap:8px;margin-top:14px;padding:10px 16px;border-radius:999px;background:#00a859;font-weight:800;font-size:.85rem}
.fl-go svg{width:16px;height:16px}
.fl-i.on .fl-t p{max-height:80px;opacity:.9;transform:none;margin-top:8px;transition-delay:.15s}
.fl-i.on .fl-go{max-height:50px;opacity:1;transform:none;transition-delay:.25s}
@media (max-width:760px){
  .fl{height:auto;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:4px}.fl::-webkit-scrollbar{display:none}
  .fl-i,.fl-i.on{flex:0 0 78%;aspect-ratio:2/3;scroll-snap-align:center}
  .fl-i img{transform:none;filter:none}.fl-t p,.fl-go{max-height:80px;opacity:1;transform:none;margin-top:8px}
}
@media (prefers-reduced-motion:reduce){.fl-i,.fl-i img{transition:none}}

/* ===== Chamada do jogo ===== */
.gp{position:relative;display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:20px;margin-top:40px;padding:34px 40px;border-radius:26px;overflow:hidden;color:#fff;text-decoration:none;background:radial-gradient(700px 360px at 90% 10%,rgba(255,197,61,.25),transparent 60%),radial-gradient(700px 400px at 0% 100%,rgba(0,168,89,.35),transparent 60%),#0b1a12;box-shadow:0 24px 60px -30px rgba(0,0,0,.7);transition:transform .4s}
.gp:hover{transform:translateY(-4px)}
.gp-k{display:inline-flex;align-items:center;gap:8px;font-size:.75rem;font-weight:900;text-transform:uppercase;letter-spacing:.08em;color:#ffc53d}
.gp-k i{width:8px;height:8px;border-radius:50%;background:#ffc53d;animation:pd 1.6s infinite}
.gp h2{font-size:clamp(2rem,4.4vw,3.4rem);font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:-.03em;line-height:1;margin:10px 0}
.gp h2 em{font-style:inherit;background:linear-gradient(90deg,#2ee88a,#ffc53d);-webkit-background-clip:text;background-clip:text;color:transparent}
.gp p{opacity:.88;max-width:460px}.gp p b{color:#2ee88a}
.gp-tiers{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 22px}
.gp-tiers span{display:flex;align-items:baseline;gap:6px;padding:7px 12px;border-radius:12px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font-size:.8rem;font-weight:700}
.gp-tiers b{font-size:1.1rem;font-weight:900;color:#2ee88a}.gp-tiers span:last-child b{color:#ffc53d}
.gp-btn{display:inline-flex;align-items:center;gap:8px;height:52px;padding:0 28px;border-radius:99px;background:linear-gradient(180deg,#ffd35a,#ffb800);color:#1a1200;font-weight:900;text-transform:uppercase;letter-spacing:.04em;box-shadow:0 12px 30px -10px rgba(255,184,0,.7)}
.gp-btn svg{width:20px;height:20px}
.gp-art svg{width:100%;height:auto;border-radius:18px;background:linear-gradient(#0e3b2a,#4fae7c 60%,#f4d58d)}
.gp-car{animation:gpcar 3.2s ease-in-out infinite;transform-box:fill-box}
@keyframes gpcar{0%{transform:translate(60px,128px) rotate(-8deg)}50%{transform:translate(190px,112px) rotate(6deg)}100%{transform:translate(60px,128px) rotate(-8deg)}}
.gp-w{animation:spin .6s linear infinite;transform-box:fill-box;transform-origin:center}
@keyframes spin{to{transform:rotate(360deg)}}
@media (max-width:800px){.gp{grid-template-columns:1fr;padding:26px 22px}.gp-art{order:-1}}
@media (prefers-reduced-motion:reduce){.gp-car,.gp-w{animation:none}}
.gp-art img{display:block;width:100%;height:auto;border-radius:18px;box-shadow:0 24px 50px -20px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.12);transform:perspective(900px) rotateY(-7deg);transition:transform .6s cubic-bezier(.2,.7,.2,1);animation:gpf 5s ease-in-out infinite}
.gp:hover .gp-art img{transform:perspective(900px) rotateY(0) scale(1.03)}
@keyframes gpf{50%{translate:0 -8px}}
@media (max-width:800px){.gp-art img{transform:none}}
@media (prefers-reduced-motion:reduce){.gp-art img{animation:none}}

/* ===== Mais vendidos ===== */
.top-sec{margin-top:44px}
.top-k{display:inline-block;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--g-d);margin-bottom:6px}
.top-i{position:relative}
.top-rk{position:absolute;z-index:3;top:-10px;left:-8px;display:grid;place-items:center;min-width:42px;height:42px;padding:0 8px;border-radius:14px;background:#0b1a12;color:#fff;font-weight:900;font-size:1rem;box-shadow:0 8px 18px -6px rgba(0,0,0,.45);transform:rotate(-6deg)}
.top-rk.r1{background:linear-gradient(135deg,#ffd35a,#ffa600);color:#3a2600}.top-rk.r2{background:linear-gradient(135deg,#e9eef0,#aeb8bc);color:#1d2629}.top-rk.r3{background:linear-gradient(135deg,#e7a06a,#b0642b)}
.vf-sec{margin-top:32px}
@media (max-width:700px){.vf-sec{margin-top:20px}}

/* ===== HERO ===== */
.hx{position:relative;height:clamp(460px,40vw,660px);color:#fff;isolation:isolate;background:radial-gradient(900px 600px at 78% 40%,rgba(0,168,89,.28),transparent 60%),linear-gradient(115deg,#06100b 0%,#0b1a12 45%,#0f2a1b 100%)}
.hx-bg{position:absolute;inset:0;z-index:-2;overflow:hidden}
.hx-photo{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scale(1.12);transition:transform 7s cubic-bezier(.2,.7,.2,1)}
.hx-photo.side{left:auto;width:62%;object-position:center 40%;-webkit-mask-image:linear-gradient(90deg,transparent 0%,#000 38%);mask-image:linear-gradient(90deg,transparent 0%,#000 38%)}
.hx-photo.full{object-position:right center}
.hxs-pix .hx-bg::after,.hxs-truck .hx-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,16,11,.95) 0%,rgba(6,16,11,.7) 38%,rgba(6,16,11,.05) 70%),linear-gradient(0deg,rgba(6,16,11,.7),transparent 35%)}
.hx.on .hx-photo{transform:scale(1)}
.hx-grid{position:absolute;inset:0;z-index:-1;opacity:.35;background-image:linear-gradient(rgba(46,232,138,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(46,232,138,.07) 1px,transparent 1px);background-size:56px 56px;-webkit-mask-image:radial-gradient(ellipse at 70% 50%,#000 10%,transparent 70%);mask-image:radial-gradient(ellipse at 70% 50%,#000 10%,transparent 70%)}
.hx-sweep{position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 40%,rgba(255,255,255,.14) 50%,transparent 60%);transform:translateX(-100%)}
.hx.on .hx-sweep{animation:hx-sweep 1.6s cubic-bezier(.4,0,.2,1) .35s}
@keyframes hx-sweep{to{transform:translateX(100%)}}
.hx-big{position:absolute;right:-1vw;bottom:-3.2vw;z-index:-1;font:900 italic clamp(7rem,19vw,19rem)/1 Inter,system-ui,sans-serif;letter-spacing:-.05em;color:transparent;-webkit-text-stroke:2px rgba(46,232,138,.18);white-space:nowrap;transform:translate(calc(var(--mx,0) * -30px),calc(var(--my,0) * -14px));transition:transform .4s ease-out}
.hx.on .hx-big{animation:hx-big 1.2s cubic-bezier(.2,.8,.2,1)}
@keyframes hx-big{from{opacity:0;translate:12% 0}}
.hx-in{position:relative;height:100%;display:grid;grid-template-columns:1.1fr 1fr;align-items:center;gap:32px}
.hx-tx{max-width:620px}
.hx-tx>*{opacity:0;transform:translateY(26px)}
.hx.on .hx-tx>*{animation:hx-up .8s cubic-bezier(.2,.8,.2,1) forwards}
.hx.on .hx-tx>:nth-child(2){animation-delay:.1s}.hx.on .hx-tx>:nth-child(3){animation-delay:.2s}.hx.on .hx-tx>:nth-child(4){animation-delay:.3s}.hx.on .hx-tx>:nth-child(5){animation-delay:.42s}
@keyframes hx-up{to{opacity:1;transform:none}}
.hx-tag{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:99px;background:rgba(46,232,138,.12);border:1px solid rgba(46,232,138,.35);color:#7dffb7;font-size:.76rem;font-weight:900;letter-spacing:.1em;text-transform:uppercase}
.hx-tag i{width:8px;height:8px;border-radius:50%;background:#2ee88a;animation:pd 1.6s infinite}
.hx h2{margin:18px 0 14px;font-weight:900;letter-spacing:-.035em;line-height:.95;text-transform:uppercase}
.hx h2 span{display:block;font-size:clamp(2.1rem,4.6vw,4.4rem)}
.hx h2 b{display:block;font-size:clamp(2.1rem,4.6vw,4.4rem);font-style:italic;background:linear-gradient(90deg,#2ee88a,#b8f25a 55%,#ffc53d);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:.1em}
.hxs-pix h2 span{font-size:clamp(3.4rem,8vw,7.4rem);color:#ffc53d}
.hx p{font-size:clamp(.98rem,1.3vw,1.15rem);line-height:1.55;opacity:.85;max-width:520px}
.hx-ctas{display:flex;flex-wrap:wrap;gap:12px;margin-top:26px}
.hx-cta{position:relative;display:inline-flex;align-items:center;gap:10px;height:56px;padding:0 28px;border-radius:14px;background:linear-gradient(180deg,#2ee88a,#00a859);color:#04220f;font-weight:900;font-size:1rem;overflow:hidden;box-shadow:0 14px 34px -12px rgba(0,168,89,.8);transition:transform .25s,box-shadow .25s}
.hx-cta::after{content:"";position:absolute;inset:0;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.45) 50%,transparent 70%);transform:translateX(-120%);animation:hx-shine 3.2s ease-in-out 1.2s infinite}
@keyframes hx-shine{40%,100%{transform:translateX(120%)}}
.hx-cta svg{width:20px;height:20px;transition:transform .25s}
.hx:hover .hx-cta{transform:translateY(-2px);box-shadow:0 18px 40px -12px rgba(0,168,89,.95)}.hx:hover .hx-cta svg{transform:translateX(4px)}
.hxs-pix .hx-cta,.hxs-game .hx-cta{background:linear-gradient(180deg,#ffd35a,#ffb800);color:#1a1200;box-shadow:0 14px 34px -12px rgba(255,184,0,.8)}
.hx-cta2{display:inline-flex;align-items:center;height:56px;padding:0 22px;border-radius:14px;border:1.5px solid rgba(255,255,255,.25);font-weight:800;background:rgba(255,255,255,.05);backdrop-filter:blur(4px)}
.hx-proofs{list-style:none;display:flex;flex-wrap:wrap;gap:8px 18px;margin:22px 0 0;padding:0;font-size:.85rem;font-weight:700;opacity:.9}
.hx-proofs li{display:flex;align-items:center;gap:6px}.hx-proofs svg{width:16px;height:16px;color:#2ee88a}
.hx-art{position:relative;height:100%;display:grid;place-items:center;transform:translate(calc(var(--mx,0) * 22px),calc(var(--my,0) * 16px));transition:transform .4s ease-out}
/* peças flutuando */
.hx-part{position:absolute;width:clamp(120px,15vw,230px);filter:drop-shadow(0 24px 30px rgba(0,0,0,.55));opacity:0}
.hx.on .hx-part{animation:hx-in-part .9s cubic-bezier(.2,.9,.3,1.2) forwards,hx-float 5s ease-in-out infinite}
.hx-part.p0{left:2%;top:10%;--r:-8deg}.hx-part.p1{right:2%;top:4%;--r:10deg;width:clamp(110px,13vw,200px)}
.hx-part.p2{left:16%;bottom:2%;--r:-22deg;width:clamp(90px,10vw,160px)}.hx-part.p3{right:10%;bottom:6%;--r:6deg}
.hx.on .hx-part.p1{animation-delay:.12s,.9s}.hx.on .hx-part.p2{animation-delay:.24s,1.4s}.hx.on .hx-part.p3{animation-delay:.36s,.5s}
@keyframes hx-in-part{from{opacity:0;transform:translateY(60px) scale(.6) rotate(var(--r))}to{opacity:1;transform:rotate(var(--r))}}
@keyframes hx-float{50%{translate:0 -14px}}
.hx-orb{position:absolute;width:62%;aspect-ratio:1;border-radius:50%;z-index:-1;background:radial-gradient(circle,rgba(46,232,138,.35),transparent 65%);filter:blur(10px);animation:hx-orb 4s ease-in-out infinite}
@keyframes hx-orb{50%{transform:scale(1.12);opacity:.7}}
/* selo PIX */
.hx-seal{justify-self:end;margin-right:6%;display:grid;place-items:center;align-content:center;width:clamp(150px,15vw,220px);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 30% 25%,#ff6b5f,#d7263d 60%,#9e1022);color:#fff;text-align:center;box-shadow:0 0 0 10px rgba(215,38,61,.22),0 24px 50px -16px rgba(0,0,0,.7);transform:rotate(-10deg) scale(0)}
.hx.on .hx-seal{animation:hx-seal .8s cubic-bezier(.3,1.5,.5,1) .35s forwards}
@keyframes hx-seal{to{transform:rotate(-10deg) scale(1)}}
.hx-seal small{font-size:.75rem;font-weight:800;text-transform:uppercase;letter-spacing:.1em}.hx-seal strong{font-size:clamp(2.6rem,4vw,3.6rem);font-weight:900;line-height:1}.hx-seal em{font-style:normal;font-weight:900;font-size:1.05rem;color:#ffd35a}
/* jogo */
.hx-game{position:relative;width:min(100%,520px);transform:perspective(1000px) rotateY(-12deg) rotateX(4deg);opacity:0}
.hx.on .hx-game{animation:hx-game .9s cubic-bezier(.2,.8,.2,1) .2s forwards}
@keyframes hx-game{from{opacity:0;translate:60px 0}to{opacity:1;translate:0}}
.hx-game img{width:100%;border-radius:20px;display:block;box-shadow:0 30px 60px -20px rgba(0,0,0,.8),0 0 0 1px rgba(255,255,255,.12)}
.hx-game-b{position:absolute;top:-16px;right:-12px;padding:10px 16px;border-radius:12px;background:linear-gradient(180deg,#ffd35a,#ffb800);color:#1a1200;font-weight:900;box-shadow:0 12px 26px -8px rgba(255,184,0,.8);transform:rotate(6deg);animation:glb 2s ease-in-out infinite}
/* selo garantia */
.hx-badge{justify-self:end;align-self:end;margin:0 4% 14%;display:flex;align-items:center;gap:12px;padding:14px 20px;border-radius:18px;background:rgba(6,20,13,.6);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(10px);opacity:0}
.hx.on .hx-badge{animation:hx-up .8s cubic-bezier(.2,.8,.2,1) .6s forwards}
.hx-badge b{font-size:2.6rem;font-weight:900;color:#2ee88a;line-height:1}.hx-badge span{font-size:.85rem;font-weight:700;line-height:1.2}
@media (max-width:900px){
  .hx{height:auto;min-height:560px;padding:40px 0 70px}
  .hx-in{grid-template-columns:1fr;gap:10px}
  .hx-photo.side{width:100%;-webkit-mask-image:linear-gradient(0deg,#000 0%,transparent 75%);mask-image:linear-gradient(0deg,#000 0%,transparent 75%);opacity:.55}
  .hx-art{height:220px;order:2}.hx-badge{display:none}.hx-seal{justify-self:center;margin:0;width:150px}
  .hx-part{width:120px}.hx-part.p1{width:110px}.hx-part.p2{width:90px}.hx-part.p3{width:120px}
  .hx-cta,.hx-cta2{height:52px}
}
@media (max-width:560px){.hx-cta2{display:none}.hx-big{bottom:auto;top:10px;font-size:8rem}.hx-game{transform:none}}
@media (prefers-reduced-motion:reduce){.hx *,.hx-photo{animation:none!important;transition:none!important}.hx-tx>*,.hx-part,.hx-badge,.hx-game{opacity:1;transform:none}.hx-seal{transform:rotate(-10deg)}}
</style>
