<template>
  <div class="adm a-shell">
    <aside class="side" :class="{ open }">
      <RouterLink to="/admin" class="s-logo" @click="open = false"><img :src="logo" alt="DLS Auto Peças"><span>Painel</span></RouterLink>
      <nav>
        <RouterLink v-for="n in nav" :key="n.to" :to="n.to" @click="open = false"><span v-html="n.i"></span>{{ n.l }}<b v-if="n.badge && pending" class="nb">{{ pending }}</b></RouterLink>
      </nav>
      <div class="s-foot">
        <a href="/" target="_blank" rel="noopener" class="s-link"><span v-html="I.ext"></span>Ver loja</a>
        <div class="s-user"><div><small>Conectado como</small><b>{{ auth.session?.user?.email }}</b></div><button class="s-out" title="Sair" @click="logout" v-html="I.out"></button></div>
      </div>
    </aside>
    <div v-if="open" class="s-bg" @click="open = false"></div>
    <div class="main">
      <header class="top"><button class="burger" aria-label="Menu" @click="open = !open" v-html="I.menu"></button><img :src="logo" alt="DLS" class="t-logo"></header>
      <main class="page"><RouterView v-slot="{ Component }"><Transition name="pg" mode="out-in"><component :is="Component" @pending="pending = $event" /></Transition></RouterView></main>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { supabase } from '../services/supabase'
import logo from '../assets/logo-dls.webp'
import '../assets/admin.css'
const auth = useAuthStore(), router = useRouter(), open = ref(false), pending = ref(0)
const S = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const I = {
  dash: S('<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>'),
  ord: S('<path d="M6 2h12l2 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6z"/><path d="M4 6h16M16 10a4 4 0 0 1-8 0"/>'),
  prod: S('<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>'),
  ban: S('<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="10" r="1.5"/><path d="m21 15-5-5L5 19"/>'),
  game: S('<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3M15.5 12h.01M18 13.5h.01"/>'),
  ship: S('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>'),
  dep: S('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M9 11h.01M12 11h.01M15 11h.01"/>'),
  cli: S('<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M17 3a4 4 0 0 1 0 8M22 21a7 7 0 0 0-4-6.3"/>'),
  ext: S('<path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/>'),
  out: S('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
  menu: S('<path d="M4 6h16M4 12h16M4 18h16"/>')
}
const nav = [{ to: '/admin/dashboard', l: 'Visão geral', i: I.dash }, { to: '/admin/pedidos', l: 'Pedidos', i: I.ord, badge: 1 }, { to: '/admin/produtos', l: 'Produtos', i: I.prod }, { to: '/admin/banners', l: 'Banners', i: I.ban }, { to: '/admin/depoimentos', l: 'Depoimentos', i: I.dep }, { to: '/admin/leads', l: 'Leads do jogo', i: I.game }, { to: '/admin/frete', l: 'Frete', i: I.ship }, { to: '/admin/clientes', l: 'Clientes', i: I.cli }]
const logout = async () => { await auth.logout(); router.replace('/admin/login') }
onMounted(async () => { const { count } = await supabase.from('orders').select('id', { count: 'exact', head: true }).eq('status', 'pago'); pending.value = count || 0 })
</script>

<style scoped>
.a-shell{display:grid;grid-template-columns:250px 1fr}
.side{position:sticky;top:0;height:100vh;background:var(--a-side);color:#c7d3cc;display:flex;flex-direction:column;padding:20px 14px}
.s-logo{display:flex;flex-direction:column;gap:6px;padding:4px 10px 22px;text-decoration:none}.s-logo img{width:150px}.s-logo span{font-size:.7rem;font-weight:800;letter-spacing:.2em;text-transform:uppercase;color:#6fdc9f}
nav{display:grid;gap:4px}
nav a{display:flex;align-items:center;gap:12px;padding:11px 12px;border-radius:10px;color:#c7d3cc;text-decoration:none;font-weight:600;font-size:.92rem;transition:background .2s,color .2s}
nav a :deep(svg){width:20px;height:20px}
nav a:hover{background:rgba(255,255,255,.06);color:#fff}
nav a.router-link-active{background:var(--a-g);color:#fff}
.nb{margin-left:auto;min-width:22px;height:22px;border-radius:11px;background:#ffc400;color:#1a1200;font-size:.72rem;display:grid;place-items:center;padding:0 6px}
.s-foot{margin-top:auto;display:grid;gap:10px}
.s-link{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:10px;color:#c7d3cc;text-decoration:none;font-weight:600;font-size:.88rem}.s-link:hover{background:rgba(255,255,255,.06)}.s-link :deep(svg){width:18px;height:18px}
.s-user{display:flex;align-items:center;gap:10px;padding:12px;border-radius:12px;background:rgba(255,255,255,.05)}
.s-user div{flex:1;min-width:0}.s-user small{display:block;font-size:.68rem;color:#8aa197}.s-user b{display:block;font-size:.8rem;color:#fff;overflow:hidden;text-overflow:ellipsis}
.s-out{width:34px;height:34px;border-radius:9px;border:0;background:rgba(255,255,255,.08);color:#fff;cursor:pointer;display:grid;place-items:center}.s-out :deep(svg){width:17px;height:17px}.s-out:hover{background:#c62828}
.main{min-width:0}.page{padding:28px 32px 60px;max-width:1400px}
.top{display:none}
.pg-enter-active,.pg-leave-active{transition:opacity .2s,transform .25s cubic-bezier(.16,1,.3,1)}.pg-enter-from{opacity:0;transform:translateY(8px)}.pg-leave-to{opacity:0}
@media (max-width:900px){
  .a-shell{grid-template-columns:1fr}
  .side{position:fixed;left:0;top:0;bottom:0;width:260px;z-index:100;transform:translateX(-100%);transition:transform .35s cubic-bezier(.16,1,.3,1)}.side.open{transform:none}
  .s-bg{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:99}
  .top{display:flex;align-items:center;gap:12px;padding:12px 16px;background:var(--a-side);position:sticky;top:0;z-index:50}
  .burger{width:40px;height:40px;border:0;border-radius:10px;background:rgba(255,255,255,.1);color:#fff;display:grid;place-items:center}.burger :deep(svg){width:22px}
  .t-logo{height:30px}.page{padding:20px 16px 50px}
}
</style>
