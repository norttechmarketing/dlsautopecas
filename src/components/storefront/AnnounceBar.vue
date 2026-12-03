<template>
  <div class="ab" role="region" aria-label="Avisos da loja">
    <div class="ab-track">
      <template v-for="k in 2" :key="k">
        <span v-for="(m, i) in MSGS" :key="k + '-' + i" class="ab-i" :aria-hidden="k === 2 ? 'true' : null">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" v-html="m.i"></svg>{{ m.t }}<i class="ab-dot"></i>
        </span>
      </template>
    </div>
  </div>
</template>

<script setup>
import { STORE } from '../../lib/store'
const pct = Math.round(STORE.pixDiscount * 100)
const MSGS = [
  { t: 'Jogue o DLS Hill Climb e ganhe até 10% OFF', i: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/>' },
  { t: `Ganhe ${pct}% OFF pagando com PIX`, i: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>' },
  { t: `Parcele em até ${STORE.maxInstallments}x sem juros no cartão`, i: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/>' },
  { t: `Garantia de ${STORE.warrantyMonths} meses em todas as peças`, i: '<path d="M12 3 5 6v6c0 4 3 7 7 9 4-2 7-5 7-9V6z"/><path d="m9 12 2 2 4-4"/>' },
  { t: 'Nota fiscal em todos os pedidos', i: '<path d="M7 3h10v18l-3-2-2 2-2-2-3 2z"/><path d="M10 8h4M10 12h4"/>' },
  { t: 'Enviamos para todo o Brasil', i: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>' },
  { t: `Dúvidas? Fale no WhatsApp ${STORE.whatsappLabel}`, i: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>' }
]
</script>

<style scoped>
.ab{background:#0b1a12;color:#fff;overflow:hidden;height:36px;display:flex;align-items:center;border-bottom:1px solid rgba(46,232,138,.18)}
.ab-track{display:flex;width:max-content;animation:ab 48s linear infinite}
.ab:hover .ab-track{animation-play-state:paused}
.ab-i{display:inline-flex;align-items:center;gap:8px;padding:0 0 0 28px;font-size:.78rem;font-weight:800;letter-spacing:.04em;text-transform:uppercase;white-space:nowrap}
.ab-i svg{width:16px;height:16px;flex:none;color:#2ee88a}
.ab-dot{width:5px;height:5px;border-radius:50%;background:#2ee88a;opacity:.6;margin-left:28px}
@keyframes ab{to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.ab-track{animation-duration:160s}}
</style>
