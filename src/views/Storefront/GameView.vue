<template>
  <div class="gm" :class="{ playing: phase === 'play' }">
    <div ref="stage" class="stage">
      <canvas ref="cv" aria-label="Jogo DLS Hill Climb"></canvas>

      <!-- HUD -->
      <div v-if="phase === 'play'" class="hud">
        <div class="h-dist"><b>{{ g?.dist || 0 }}</b><small>metros</small></div>
        <div class="h-fuel" :class="{ low: fuel < 25 }"><span>Combustível</span><i :style="{ width: fuel + '%' }"></i></div>
        <div class="h-next" v-if="next"><span>Próximo: <b>{{ next.p }}% OFF</b> em {{ next.m }} m</span><i :style="{ width: nextPct + '%' }"></i></div>
        <div class="h-next done" v-else><span>🏆 Desconto máximo garantido!</span></div>
        <div v-if="won" class="h-won">{{ won.p }}% OFF garantido</div>
        <div class="h-ctl">
          <button v-if="left > 0" type="button" title="Recomeçar (usa 1 tentativa)" @click="restart"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg><span>Recomeçar <small>({{ left }})</small></span></button>
          <button type="button" class="fin" title="Finalizar e ver meu desconto" @click="quit"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3v18h2v-7h6l1 2h6V5h-7l-1-2z"/></svg><span>Finalizar</span></button>
        </div>
      </div>
      <div v-if="phase === 'play'" class="pads">
        <button class="pad brk" aria-label="Freio / ré" @pointerdown.prevent="set('brake', true)" @pointerup="set('brake', false)" @pointerleave="set('brake', false)" @pointercancel="set('brake', false)">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M15 6l-6 6 6 6"/></svg><span>Freio</span></button>
        <button class="pad gas" aria-label="Acelerar" @pointerdown.prevent="set('gas', true)" @pointerup="set('gas', false)" @pointerleave="set('gas', false)" @pointercancel="set('gas', false)">
          <span>Acelerar</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6l6 6-6 6"/></svg></button>
      </div>

      <!-- CAPA -->
      <transition name="fade">
        <div v-if="phase === 'cover'" class="cover">
          <div class="cv-grid">
          <figure class="cv-art"><img :src="capa" :srcset="`${capaSm} 800w, ${capa} 1600w`" sizes="(max-width: 860px) 90vw, 560px" alt="Picape verde subindo o morro" width="1600" height="900" fetchpriority="high"><span class="cv-glow"></span></figure>
          <div class="cv-in">
            <span class="cv-tag"><i></i>Jogue e ganhe desconto de verdade</span>
            <h1><span>DLS</span> Hill Climb</h1>
            <p>Suba o morro com a picape da DLS, pegue os galões de combustível e vá o mais longe que conseguir. <b>Quanto mais longe você chegar, maior o seu desconto na loja.</b></p>
            <ol class="tiers">
              <li v-for="(t, i) in TIERS" :key="t.m" :style="{ '--i': i }"><b>{{ t.p }}%</b><span>OFF</span><small>{{ t.m.toLocaleString('pt-BR') }} m</small></li>
            </ol>
            <template v-if="left > 0">
              <form v-if="!player || editP" class="who" @submit.prevent="savePlayer">
                <input v-model="form.name" placeholder="Seu nome" autocomplete="name" required maxlength="80" aria-label="Seu nome">
                <input v-model="form.phone" placeholder="WhatsApp com DDD" autocomplete="tel" inputmode="tel" required aria-label="WhatsApp com DDD" @input="form.phone = maskPhone(form.phone)">
                <label class="lgpd"><input v-model="form.ok" type="checkbox" required> Aceito receber meu cupom e ofertas da DLS no WhatsApp.</label>
                <button class="play" :disabled="busy"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>{{ busy ? 'Entrando...' : 'Jogar agora' }}</button>
              </form>
              <template v-else>
                <button class="play" :disabled="busy" @click="start"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>{{ busy ? 'Carregando...' : 'Jogar agora' }}</button>
                <p class="me">Jogando como <b>{{ player.name }}</b> · <button type="button" @click="editP = true">trocar</button></p>
              </template>
              <p v-if="err" class="err cv-err">{{ err }}</p>
            </template>
            <div v-else class="nomore"><b>Suas 3 tentativas de hoje acabaram.</b><span>Volte amanhã para tentar de novo!</span><RouterLink v-if="savedCp" to="/catalogo" class="btn-p">Usar meu cupom {{ savedCp.code }}</RouterLink></div>
            <div class="tries" :aria-label="`${left} de ${MAX_TRIES} tentativas restantes hoje`"><i v-for="n in MAX_TRIES" :key="n" :class="{ on: n <= left }"></i><span>{{ left }} de {{ MAX_TRIES }} tentativas hoje</span></div>
            <p class="ctrl"><kbd>→</kbd> ou <kbd>D</kbd> acelera · <kbd>←</kbd> ou <kbd>A</kbd> freia · no celular, use os botões na tela</p>
            <p v-if="best" class="best">Seu recorde: <b>{{ best }} m</b></p>
          </div>
          </div>
        </div>
      </transition>

      <!-- FIM -->
      <transition name="fade">
        <div v-if="phase === 'over'" class="over">
          <div class="ov-card">
            <span class="ov-k">{{ { crash: 'Capotou!', fuel: 'Acabou o combustível!', quit: 'Partida finalizada' }[g.over] }}</span>
            <h2>{{ g.dist.toLocaleString('pt-BR') }} m</h2>
            <p v-if="g.dist >= best && g.dist > 0" class="rec">Novo recorde!</p>

            <template v-if="coupon">
              <div class="cp-box">
                <small>Seu cupom de {{ coupon.percent }}% OFF</small>
                <div class="cp-code"><b>{{ coupon.code }}</b><button @click="copy">{{ copied ? 'Copiado!' : 'Copiar' }}</button></div>
                <small>Válido até {{ new Date(coupon.expires_at).toLocaleDateString('pt-BR') }} · uso único · já fica aplicado no checkout</small>
              </div>
              <div class="ov-act"><RouterLink to="/catalogo" class="btn-p">Usar na loja agora</RouterLink><button v-if="left > 0" class="btn-g" @click="start">Tentar ir mais longe ({{ left }} restante{{ left > 1 ? 's' : '' }})</button></div>
            </template>

            <template v-else-if="tier">
              <p class="ov-win">Você garantiu <b>{{ tier.p }}% de desconto</b>!</p>
              <div class="claim">
                <p v-if="err" class="err">{{ err }}</p>
                <button class="btn-p" :disabled="busy || !playId" @click="claim">{{ busy ? 'Gerando...' : 'Gerar meu cupom' }}</button>
              </div>
              <button v-if="left > 0" class="btn-g sm" @click="start">Jogar de novo para ganhar mais ({{ left }} restante{{ left > 1 ? 's' : '' }})</button>
            </template>

            <template v-else>
              <p class="ov-miss">Faltaram <b>{{ 200 - g.dist }} m</b> para ganhar <b>3% OFF</b>. Bora de novo?</p>
              <div class="ov-act"><button v-if="left > 0" class="btn-p" @click="start">Jogar de novo ({{ left }} restante{{ left > 1 ? 's' : '' }})</button><p v-else class="nomore-s">Suas 3 tentativas de hoje acabaram. Volte amanhã!</p><RouterLink to="/" class="btn-g">Voltar à loja</RouterLink></div>
            </template>
            <p v-if="!left && !coupon && tier" class="nomore-s">Esta foi sua última tentativa de hoje: gere o cupom agora!</p>
            <p class="tip">Dica: no ar, acelerar inclina o carro para trás e frear inclina para frente.</p>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue'
import { createGame, step, draw, TIERS, tierFor } from '../../game/hillclimb'
import { claimGameCoupon, startGamePlay, finishGamePlay } from '../../services/supabase'
import capa from '../../assets/jogo-capa.webp'
import capaSm from '../../assets/jogo-capa-sm.webp'
import { saveCoupon, getSavedCoupon } from '../../lib/coupon'

const cv = ref(null), stage = ref(null), phase = ref('cover'), g = ref(null), fuel = ref(100), copied = ref(false)
const best = ref(+(localStorage.getItem('dls-hc-best') || 0)), coupon = ref(null), busy = ref(false), err = ref('')
const PKEY = 'dls-hc-player'
const readP = () => { try { return JSON.parse(localStorage.getItem(PKEY) || 'null') } catch { return null } }
const player = ref(readP()), editP = ref(false), playId = ref(null)
const form = reactive({ name: player.value?.name || '', phone: player.value?.phone || '', ok: true })
// limite de tentativas por dia (por aparelho)
const MAX_TRIES = 3
const today = () => new Date().toLocaleDateString('sv-SE')
// o servidor controla as tentativas; aqui só guardamos o último valor informado por ele
const readTries = () => { try { const t = JSON.parse(localStorage.getItem('dls-hc-tries') || 'null'); return t?.d === today() ? t.n : 0 } catch { return 0 } }
const setUsed = n => { used.value = n; try { localStorage.setItem('dls-hc-tries', JSON.stringify({ d: today(), n })) } catch {} }
const used = ref(readTries())
const left = computed(() => Math.max(0, MAX_TRIES - used.value))
const savedCp = ref(getSavedCoupon())
let ctx, W = 0, H = 0, raf = 0, last = 0, acc = 0, visible = true, io

const won = computed(() => g.value && tierFor(g.value.dist) ? tierFor(g.value.dist) : null)
const tier = computed(() => g.value ? tierFor(g.value.dist) : null)
const next = computed(() => TIERS.find(t => (g.value?.dist || 0) < t.m))
const nextPct = computed(() => { const n = next.value; if (!n) return 100; const i = TIERS.indexOf(n), prev = i ? TIERS[i - 1].m : 0; return Math.min(100, ((g.value?.dist || 0) - prev) / (n.m - prev) * 100) })
const maskPhone = v => { const d = v.replace(/\D/g, '').slice(0, 11); return d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d }

function resize() {
  const r = stage.value.getBoundingClientRect(), dpr = Math.min(1.5, devicePixelRatio || 1)
  W = r.width; H = r.height; cv.value.width = W * dpr; cv.value.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
function loop(ts) {
  raf = requestAnimationFrame(loop)
  if (!visible) { last = ts; return }
  const dt = Math.min(100, ts - (last || ts)); last = ts; acc += dt
  while (acc >= 1000 / 60) {
    acc -= 1000 / 60
    if (phase.value === 'play') { step(g.value); if (g.value.over) end() }
    else if (phase.value === 'cover') { g.value.gas = true; step(g.value); if (g.value.over || g.value.dist > 120) g.value = createGame() }
  }
  fuel.value = g.value.fuel
  draw(ctx, g.value, W, H)
}
async function savePlayer() {
  player.value = { name: form.name.trim(), phone: form.phone }; editP.value = false
  try { localStorage.setItem(PKEY, JSON.stringify(player.value)) } catch {}
  start()
}
async function start() {
  if (!player.value) { phase.value = 'cover'; return }
  if (busy.value) return
  err.value = ''; busy.value = true
  try {
    const r = await startGamePlay(player.value.name, player.value.phone)
    playId.value = r.play_id; setUsed(MAX_TRIES - r.remaining)
  } catch (e) {
    busy.value = false
    const m = (e.message || '').replace(/^.*?:\s*/, '')
    if (/tentativas/i.test(m)) setUsed(MAX_TRIES)
    err.value = m || 'Não foi possível iniciar a partida. Verifique sua internet.'
    if (phase.value !== 'cover') phase.value = 'cover'
    return
  }
  busy.value = false
  g.value = createGame(); coupon.value = null; copied.value = false; phase.value = 'play'; stage.value.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
function end() {
  if (g.value.ended) return
  g.value.ended = true
  const id = playId.value, dist = g.value.dist
  if (id) finishGamePlay(id, dist).then(d => { if (typeof d === 'number' && g.value && d < g.value.dist) g.value.dist = d }).catch(() => {})
  setTimeout(() => {
    phase.value = 'over'
    if (g.value.dist > best.value) { best.value = g.value.dist; try { localStorage.setItem('dls-hc-best', best.value) } catch {} }
  }, 700)
}
const quit = () => { if (phase.value !== 'play' || g.value.over || g.value.ended) return; g.value.gas = g.value.brake = false; g.value.over = 'quit'; end() }
const restart = () => { if (phase.value !== 'play') return; if (left.value > 0 && confirm(`Recomeçar usa 1 das suas tentativas de hoje (restam ${left.value}). Continuar?`)) { if (playId.value && !g.value.ended) { g.value.ended = true; finishGamePlay(playId.value, g.value.dist).catch(() => {}) } start() } }
const set = (k, v) => { if (g.value && phase.value === 'play') g.value[k] = v }
const KEYS = { ArrowRight: 'gas', KeyD: 'gas', ArrowUp: 'gas', ArrowLeft: 'brake', KeyA: 'brake', ArrowDown: 'brake' }
const kd = e => { const k = KEYS[e.code]; if (!k) { if ((e.code === 'Space' || e.code === 'Enter') && phase.value !== 'play' && !e.target.closest('form')) { e.preventDefault(); start() } return } if (phase.value === 'play') { e.preventDefault(); set(k, true) } }
const ku = e => { const k = KEYS[e.code]; if (k) set(k, false) }
async function claim() {
  err.value = ''; busy.value = true
  try {
    const c = await claimGameCoupon(playId.value)
    coupon.value = c; savedCp.value = { code: c.code, percent: Number(c.percent) }; saveCoupon({ code: c.code, percent: Number(c.percent) })
    try { window.fbq?.('track', 'Lead', { content_name: 'DLS Hill Climb', value: Number(c.percent) }) } catch {}
  } catch (e) { err.value = e.message.replace(/^.*?:\s*/, '') || 'Não foi possível gerar o cupom.' }
  busy.value = false
}
const copy = async () => { try { await navigator.clipboard.writeText(coupon.value.code); copied.value = true; setTimeout(() => (copied.value = false), 2000) } catch {} }

onMounted(() => {
  ctx = cv.value.getContext('2d'); g.value = createGame(); resize()
  addEventListener('resize', resize); addEventListener('keydown', kd); addEventListener('keyup', ku)
  io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(stage.value)
  raf = requestAnimationFrame(loop)
  const saved = getSavedCoupon(); if (saved) form.name = ''
})
onBeforeUnmount(() => { cancelAnimationFrame(raf); io?.disconnect(); removeEventListener('resize', resize); removeEventListener('keydown', kd); removeEventListener('keyup', ku) })
</script>

<style scoped>
.gm{padding:18px 0 40px;background:#0b1a12}
.stage{position:relative;width:min(1240px,100% - 24px);margin:0 auto;height:min(78vh,680px);min-height:440px;border-radius:24px;overflow:hidden;box-shadow:0 30px 80px -30px rgba(0,0,0,.8);touch-action:none;user-select:none;-webkit-user-select:none}
canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
/* HUD */
.hud{position:absolute;inset:14px 14px auto 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start;pointer-events:none;color:#fff;font-family:Inter,system-ui,sans-serif}
.hud>div{background:rgba(6,20,13,.72);backdrop-filter:blur(6px);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:8px 14px}
.h-dist{display:flex;align-items:baseline;gap:6px}.h-dist b{font-size:1.9rem;font-weight:900;line-height:1;font-variant-numeric:tabular-nums}.h-dist small{opacity:.7;font-weight:700}
.h-fuel,.h-next{min-width:170px;display:flex;flex-direction:column;gap:6px;font-size:.74rem;font-weight:800;text-transform:uppercase;letter-spacing:.05em}
.h-fuel i,.h-next i{display:block;height:8px;border-radius:9px;background:linear-gradient(90deg,#2ee88a,#00a859);transition:width .2s}
.h-fuel.low i{background:linear-gradient(90deg,#ff5a4f,#ff9f1a);animation:blink .6s infinite alternate}
.h-next i{background:linear-gradient(90deg,#ffc53d,#ff9f1a)}.h-next b{color:#ffc53d}
.h-won{background:#00a859!important;font-weight:900;font-size:.85rem;align-self:center;animation:pop .4s}
@keyframes blink{to{opacity:.4}}@keyframes pop{from{transform:scale(.6);opacity:0}}
.pads{position:absolute;inset:auto 14px 14px 14px;display:flex;justify-content:space-between;pointer-events:none}
.pad{pointer-events:auto;display:flex;align-items:center;gap:8px;height:78px;padding:0 26px;border-radius:20px;border:0;font:900 1rem Inter,system-ui,sans-serif;color:#fff;cursor:pointer;text-transform:uppercase;letter-spacing:.04em;box-shadow:0 10px 24px -8px rgba(0,0,0,.6);transition:transform .08s}
.pad svg{width:28px;height:28px}.pad:active{transform:scale(.94)}
.brk{background:linear-gradient(180deg,#e5484d,#b4232a)}.gas{background:linear-gradient(180deg,#2ee88a,#00a859);color:#04220f}
/* capa */
.cover,.over{position:absolute;inset:0;display:grid;place-items:center;padding:24px;background:radial-gradient(900px 500px at 20% 10%,rgba(0,168,89,.35),transparent 60%),linear-gradient(180deg,rgba(6,20,13,.55),rgba(6,20,13,.88));color:#fff;text-align:center;overflow:auto}
.cv-in{max-width:760px}
.cv-tag{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:99px;background:rgba(46,232,138,.14);border:1px solid rgba(46,232,138,.35);color:#7dffb7;font-size:.78rem;font-weight:800;text-transform:uppercase;letter-spacing:.06em}
.cv-tag i{width:8px;height:8px;border-radius:50%;background:#2ee88a;box-shadow:0 0 0 0 rgba(46,232,138,.6);animation:pls 1.6s infinite}
@keyframes pls{70%{box-shadow:0 0 0 10px rgba(46,232,138,0)}}
.cover h1{font-size:clamp(2.4rem,7vw,5rem);font-weight:900;letter-spacing:-.04em;line-height:.95;margin:16px 0 14px;text-transform:uppercase;font-style:italic;text-shadow:0 6px 30px rgba(0,0,0,.45)}
.cover h1 span{background:linear-gradient(90deg,#2ee88a,#ffc53d);-webkit-background-clip:text;background-clip:text;color:transparent}
.cover p{opacity:.92;font-size:clamp(.95rem,1.6vw,1.1rem);line-height:1.55;max-width:600px;margin:0 auto}
.tiers{list-style:none;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:26px auto;max-width:620px;padding:0}
.tiers li{display:flex;flex-direction:column;align-items:center;padding:14px 6px 12px;border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.14);animation:rise .6s cubic-bezier(.2,.8,.2,1) both;animation-delay:calc(var(--i) * 90ms + .15s)}
.tiers li:last-child{background:linear-gradient(160deg,rgba(255,197,61,.3),rgba(255,159,26,.08));border-color:rgba(255,197,61,.6)}
.tiers b{font-size:2rem;font-weight:900;line-height:1}.tiers span{font-size:.72rem;font-weight:900;letter-spacing:.12em;color:#7dffb7}.tiers small{margin-top:6px;font-weight:700;opacity:.8}
@keyframes rise{from{opacity:0;transform:translateY(18px)}}
.play{display:inline-flex;align-items:center;gap:10px;height:62px;padding:0 38px;border-radius:99px;border:0;background:linear-gradient(180deg,#ffd35a,#ffb800);color:#1a1200;font:900 1.15rem Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;box-shadow:0 14px 40px -10px rgba(255,184,0,.7);animation:breathe 2.2s ease-in-out infinite;transition:transform .2s}
.play svg{width:24px;height:24px}.play:hover{transform:scale(1.05)}
@keyframes breathe{50%{box-shadow:0 14px 50px -6px rgba(255,184,0,.95)}}
.ctrl{margin-top:16px!important;font-size:.82rem!important;opacity:.7!important}
kbd{display:inline-block;padding:1px 7px;border-radius:6px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.25);font:700 .78rem Inter,system-ui,sans-serif}
.best{margin-top:8px!important;font-size:.86rem!important}
/* fim */
.ov-card{width:min(460px,100%);padding:30px 26px;border-radius:24px;background:rgba(10,28,19,.92);border:1px solid rgba(255,255,255,.12);box-shadow:0 30px 70px -20px rgba(0,0,0,.7);animation:rise .5s cubic-bezier(.2,.8,.2,1)}
.ov-k{font-size:.8rem;font-weight:900;text-transform:uppercase;letter-spacing:.12em;color:#ff9f1a}
.ov-card h2{font-size:3.4rem;font-weight:900;letter-spacing:-.03em;margin:6px 0 4px}
.rec{color:#ffc53d;font-weight:800;margin-bottom:6px}
.ov-win,.ov-miss{margin:10px 0 16px;opacity:.92}.ov-win b{color:#2ee88a}.ov-miss b{color:#ffc53d}
.claim{display:grid;gap:10px;text-align:left}
.claim input:not([type=checkbox]){height:48px;border-radius:12px;border:1.5px solid rgba(255,255,255,.18);background:rgba(255,255,255,.07);color:#fff;padding:0 14px;font:inherit}
.claim input:focus{outline:none;border-color:#2ee88a}
.lgpd{display:flex;gap:8px;align-items:flex-start;font-size:.78rem;opacity:.8}
.err{background:rgba(229,72,77,.18);color:#ffb3b5;padding:8px 12px;border-radius:10px;font-size:.85rem}
.btn-p,.btn-g{display:inline-flex;align-items:center;justify-content:center;height:50px;padding:0 22px;border-radius:14px;font:800 .95rem Inter,system-ui,sans-serif;cursor:pointer;text-decoration:none;border:0}
.btn-p{background:linear-gradient(180deg,#2ee88a,#00a859);color:#04220f}.btn-g{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.2)}
.btn-g.sm{height:42px;margin-top:10px;width:100%}
.ov-act{display:grid;gap:10px;margin-top:16px}
.cp-box{margin-top:12px;padding:16px;border-radius:16px;border:2px dashed #2ee88a;background:rgba(46,232,138,.08);display:grid;gap:8px}
.cp-box small{opacity:.8}
.cp-code{display:flex;align-items:center;justify-content:center;gap:12px}.cp-code b{font-size:1.8rem;letter-spacing:.12em;font-weight:900;color:#2ee88a}
.cp-code button{height:36px;padding:0 14px;border-radius:10px;border:0;background:#fff;color:#0b1a12;font-weight:800;cursor:pointer}
.tip{margin-top:16px;font-size:.78rem;opacity:.6}
.fade-enter-active,.fade-leave-active{transition:opacity .35s}.fade-enter-from,.fade-leave-to{opacity:0}
@media (max-width:640px){.stage{height:calc(100svh - 120px);border-radius:18px}.tiers{grid-template-columns:repeat(2,1fr)}.pad{height:86px;padding:0 20px}.pad span{display:none}.hud>div{padding:6px 10px}.h-fuel,.h-next{min-width:130px}.h-dist b{font-size:1.5rem}}
@media (prefers-reduced-motion:reduce){.play,.tiers li{animation:none}}
.cv-grid{display:grid;grid-template-columns:1.05fr 1fr;gap:36px;align-items:center;width:min(1120px,100%);text-align:left}
.cv-grid .cv-in{max-width:none}.cv-grid .cover p,.cv-grid p{margin-left:0}
.cv-grid .tiers{margin:22px 0;max-width:none}
.cv-art{position:relative;margin:0;order:2;border-radius:22px;overflow:visible;animation:art-in .9s cubic-bezier(.2,.8,.2,1) both}
.cv-art img{display:block;width:100%;height:auto;border-radius:22px;box-shadow:0 30px 60px -20px rgba(0,0,0,.7),0 0 0 1px rgba(255,255,255,.12);transform:perspective(900px) rotateY(-8deg) rotateX(3deg);transition:transform .6s cubic-bezier(.2,.7,.2,1);animation:float 5s ease-in-out infinite}
.cv-art:hover img{transform:perspective(900px) rotateY(0) rotateX(0) scale(1.02)}
.cv-glow{position:absolute;inset:12% 8% -6%;z-index:-1;border-radius:50%;background:radial-gradient(closest-side,rgba(46,232,138,.45),transparent);filter:blur(30px)}
@keyframes float{50%{translate:0 -10px}}
@keyframes art-in{from{opacity:0;transform:translateX(40px) scale(.95)}}
@media (max-width:860px){.cv-grid{grid-template-columns:1fr;gap:18px;text-align:center}.cv-art{order:0;max-width:440px;margin:0 auto}.cv-art img{transform:none}.cv-grid .tiers{margin:18px auto}}
@media (prefers-reduced-motion:reduce){.cv-art,.cv-art img{animation:none}}
.tries{display:flex;align-items:center;gap:6px;margin-top:14px;font-size:.8rem;font-weight:700;opacity:.85}
.cv-grid .tries{justify-content:flex-start}.tries i{width:22px;height:8px;border-radius:9px;background:rgba(255,255,255,.18)}.tries i.on{background:linear-gradient(90deg,#2ee88a,#ffc53d)}.tries span{margin-left:6px}
.nomore{display:grid;gap:6px;padding:16px 18px;border-radius:16px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.15);max-width:440px}
.nomore b{color:#ffc53d}.nomore .btn-p{margin-top:6px}
.nomore-s{color:#ffc53d;font-weight:700;font-size:.9rem;margin-top:10px}
@media (max-width:860px){.cv-grid .tries{justify-content:center}.nomore{margin:0 auto}}
.h-ctl{margin-left:auto;display:flex;gap:8px;padding:0!important;background:none!important;border:0!important;backdrop-filter:none!important}
.h-ctl button{pointer-events:auto;display:inline-flex;align-items:center;gap:7px;height:44px;padding:0 14px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(6,20,13,.72);backdrop-filter:blur(6px);color:#fff;font:800 .8rem Inter,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.04em;cursor:pointer;transition:background .2s,transform .1s}
.h-ctl button:hover{background:rgba(6,20,13,.9)}.h-ctl button:active{transform:scale(.95)}
.h-ctl svg{width:18px;height:18px}.h-ctl small{opacity:.7}
.h-ctl .fin{background:linear-gradient(180deg,#ffd35a,#ffb800);color:#1a1200;border-color:transparent}.h-ctl .fin:hover{background:linear-gradient(180deg,#ffdc75,#ffc21a)}
@media (max-width:640px){.h-ctl{position:absolute;right:0;top:0}.h-ctl span{display:none}.h-ctl button{width:44px;padding:0;justify-content:center}}
.who{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:520px}
.who input:not([type=checkbox]){height:50px;border-radius:12px;border:1.5px solid rgba(255,255,255,.2);background:rgba(255,255,255,.08);color:#fff;padding:0 14px;font:inherit}
.who input::placeholder{color:rgba(255,255,255,.6)}.who input:focus{outline:none;border-color:#2ee88a}
.who .lgpd,.who .play{grid-column:1/-1}.who .play{justify-self:start;margin-top:4px}
.me{margin-top:12px!important;font-size:.88rem!important}.me button{background:none;border:0;color:#7dffb7;font:inherit;font-weight:800;text-decoration:underline;cursor:pointer}
.cv-err{margin-top:12px;max-width:520px}
@media (max-width:860px){.who{margin:0 auto;grid-template-columns:1fr}.who .play{justify-self:center}}
</style>
