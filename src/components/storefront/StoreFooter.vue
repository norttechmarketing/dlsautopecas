<template>
  <footer class="main-footer">
    <div class="container footer-grid">
      <div class="footer-section brand-section">
        <div class="brand-logo-footer">
          <img :src="logoDls" alt="DLS Auto Peças" width="520" height="159" style="height:52px;width:auto;display:block">
        </div>
        <p>Especialistas em peças para linha Diesel. Qualidade, agilidade e performance para o seu veículo comercial.</p>
      </div>
      
      <div class="footer-section">
        <h4>Links Rápidos</h4>
        <ul>
          <li><router-link to="/catalogo">Catálogo de Produtos</router-link></li>
          <li><router-link to="/carrinho">Meu Carrinho</router-link></li>
          <li><router-link to="/minha-conta">Rastrear Pedido</router-link></li>
        </ul>
      </div>
      
      <div class="footer-section">
        <h4>Atendimento</h4>
        <div class="contact-info">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <div>
            <p>Rua São Paulo, 3339</p>
            <p>Joinville - SC</p>
          </div>
        </div>
      </div>

      <div class="footer-section">
        <h4>Contato</h4>
        <a :href="wa" target="_blank" rel="noopener" class="ct wa"><svg viewBox="0 0 24 24" fill="currentColor"><path :d="WA_ICON"/></svg>{{ STORE.whatsappLabel }}</a>
        <a :href="`mailto:${STORE.email}`" class="ct"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>{{ STORE.email }}</a>
        <div class="soc">
          <a :href="STORE.instagram" target="_blank" rel="noopener" aria-label="Instagram da DLS"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg></a>
          <a :href="STORE.facebook" target="_blank" rel="noopener" aria-label="Facebook da DLS"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.6V21z"/></svg></a>
          <a :href="wa" target="_blank" rel="noopener" aria-label="WhatsApp da DLS"><svg viewBox="0 0 24 24" fill="currentColor"><path :d="WA_ICON"/></svg></a>
        </div>
      </div>
    </div>

    <a v-if="$route.path !== '/jogo'" :href="wa" target="_blank" rel="noopener" class="wa-float" aria-label="Fale conosco no WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor"><path :d="WA_ICON"/></svg><span>Fale conosco</span></a>

    <div class="container pay-strip">
      <div class="ps-b"><span class="ps-k">Formas de pagamento</span>
        <div class="ps-l"><span class="pm pix"><svg viewBox="0 0 24 24" fill="currentColor"><path d="m12 2.5 3.6 3.6-2.3 2.3a1.9 1.9 0 0 1-2.6 0L8.4 6.1zM6.1 8.4l2.3 2.3a1.9 1.9 0 0 1 0 2.6l-2.3 2.3L2.5 12zm11.8 0 3.6 3.6-3.6 3.6-2.3-2.3a1.9 1.9 0 0 1 0-2.6zM12 21.5l-3.6-3.6 2.3-2.3a1.9 1.9 0 0 1 2.6 0l2.3 2.3z"/></svg>Pix</span><span class="pm">Cartão de crédito <b>até {{ STORE.maxInstallments }}x</b></span><span class="pm">Boleto</span><span class="pm">Depósito</span></div></div>
      <div class="ps-b"><span class="ps-k">Compra segura</span>
        <div class="ps-l"><span class="pm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>Site protegido (SSL)</span><span class="pm">Pagamentos via Asaas</span><span class="pm">Nota fiscal</span></div></div>
    </div>

    <div class="footer-bottom">
      <p>&copy; 2026 DLS Auto Peças. Todos os direitos reservados.</p>
    </div>
  </footer>
</template>

<script setup>
import logoDls from '../../assets/logo-dls.webp'
import { RouterLink } from 'vue-router'
import { STORE, waLink, WA_HELLO } from '../../lib/store'
const wa = waLink(WA_HELLO)
const WA_ICON = 'M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .1-3.3-.8-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.3-.3.6-.3.8-.3h.6c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .5l-.4.6-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l2 1c.3.1.5.2.5.3.1.2.1.6-.1 1.1z'
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.main-footer {
  background-color: var(--footer-bg);
  color: var(--footer-text);
  padding-top: 4rem;
  border-top: 6px solid var(--primary-light);
  transition: background-color 0.3s ease, color 0.3s ease;
}

.footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 3rem;
}

@media (min-width: 768px) {
  .footer-grid {
    grid-template-columns: 1.6fr 1fr 1fr 1.4fr;
  }
}

.brand-section p {
  margin-top: 1.5rem;
  max-width: 350px;
}

.brand-logo-footer {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.logo-dls {
  color: var(--header-text);
  font-style: italic;
}

.logo-text {
  color: var(--primary-light);
}

.footer-section h4 {
  font-size: 1.125rem;
  font-weight: 700;
  color: var(--header-text);
  margin-bottom: 1.5rem;
  margin-top: 0;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.footer-section p {
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0;
}

.footer-section ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.footer-section ul a {
  color: var(--footer-text);
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
  display: inline-block;
}

.footer-section ul a:hover {
  color: var(--primary-light);
  transform: translateX(4px);
}

.contact-info {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
}

.contact-info svg {
  width: 1.5rem;
  height: 1.5rem;
  color: var(--primary-light);
  flex-shrink: 0;
}

.footer-bottom {
  text-align: center;
  margin-top: 4rem;
  padding: 1.5rem 0;
  background-color: rgba(0, 0, 0, 0.2);
  font-size: 0.875rem;
  color: var(--text-muted);
}
.ct{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none;margin-bottom:12px;font-size:.88rem;overflow-wrap:anywhere}
.ct svg{width:18px;height:18px;flex:none;color:#00a859}.ct:hover{color:#fff}.ct.wa svg{color:#25d366}
.soc{display:flex;gap:10px;margin-top:6px}
.soc a{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.25);color:inherit;transition:.2s}
.soc a:hover{background:#00a859;border-color:#00a859;color:#fff;transform:translateY(-2px)}.soc svg{width:18px;height:18px}
.wa-float{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;height:56px;padding:0 18px 0 16px;border-radius:999px;background:#25d366;color:#fff;font-weight:800;text-decoration:none;box-shadow:0 10px 28px -8px rgba(37,211,102,.7);animation:waPulse 2.6s infinite}
.wa-float svg{width:26px;height:26px}.wa-float:hover{background:#1ebe5a}
@keyframes waPulse{0%,100%{box-shadow:0 10px 28px -8px rgba(37,211,102,.7),0 0 0 0 rgba(37,211,102,.45)}50%{box-shadow:0 10px 28px -8px rgba(37,211,102,.7),0 0 0 12px rgba(37,211,102,0)}}
@media (max-width:767px){.wa-float span{display:none}.wa-float{width:56px;padding:0;justify-content:center;bottom:84px}}
@media (prefers-reduced-motion:reduce){.wa-float{animation:none}}
.pay-strip{display:flex;flex-wrap:wrap;gap:28px 56px;margin-top:2.6rem;padding-top:2rem;border-top:1px solid rgba(255,255,255,.1)}
.ps-k{display:block;font-size:.72rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#7dffb7;margin-bottom:12px}
.ps-l{display:flex;flex-wrap:wrap;gap:10px}
.pm{display:inline-flex;align-items:center;gap:7px;height:38px;padding:0 14px;border-radius:10px;background:#fff;color:#0b1a12;font-size:.82rem;font-weight:700;transition:transform .25s}
.pm b{color:#00813f}.pm svg{width:16px;height:16px}.pm.pix svg{color:#32bcad}.pm:hover{transform:translateY(-2px)}
</style>