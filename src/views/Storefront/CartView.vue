<template>
  <div class="wrap cart-page">
    <h1>Meu carrinho <small v-if="cart.items.length">({{ cart.totalItems }} {{ cart.totalItems === 1 ? 'item' : 'itens' }})</small></h1>
    <div v-if="!cart.items.length" class="empty">
      <h3>Seu carrinho está vazio</h3><p>Encontre a peça certa para o seu caminhão no catálogo.</p>
      <RouterLink to="/catalogo" class="btn btn-primary" style="margin-top:18px">Ver catálogo</RouterLink>
    </div>
    <div v-else class="cart-grid">
      <ul class="lines">
        <li v-for="it in cart.items" :key="it.id" class="line box">
          <RouterLink :to="`/produto/${it.slug || it.id}`" class="l-img"><img v-if="it.image" :src="it.image" :alt="it.name"><span v-else>DLS</span></RouterLink>
          <div class="l-info">
            <RouterLink :to="`/produto/${it.slug || it.id}`" class="l-name">{{ it.name }}</RouterLink>
            <small v-if="it.sku">SKU {{ it.sku }}</small>
            <div class="l-act">
              <div class="qty"><button aria-label="Diminuir" @click="cart.updateQuantity(it.id, it.quantity - 1)">−</button><span>{{ it.quantity }}</span><button aria-label="Aumentar" @click="cart.updateQuantity(it.id, Math.min(it.stock || 99, it.quantity + 1))">+</button></div>
              <button class="rm" @click="cart.removeItem(it.id)">Remover</button>
            </div>
          </div>
          <div class="l-price"><strong>{{ brl(pix(it.price * it.quantity)) }}</strong><small>no PIX</small><span>{{ brl(it.price * it.quantity) }} no cartão</span></div>
        </li>
      </ul>
      <aside class="sum box">
        <h2>Resumo</h2>
        <div class="row"><span>Subtotal</span><span>{{ brl(cart.cartTotal) }}</span></div>
        <div class="row g"><span>Desconto PIX ({{ Math.round(STORE.pixDiscount * 100) }}%)</span><span>− {{ brl(cart.cartTotal - pix(cart.cartTotal)) }}</span></div>
        <div class="row"><span>Frete</span><span>Calculado no pedido</span></div>
        <div class="tot"><span>Total no PIX</span><strong>{{ brl(pix(cart.cartTotal)) }}</strong></div>
        <p class="alt">ou {{ brl(cart.cartTotal) }} no cartão</p>
        <RouterLink to="/checkout" class="btn btn-buy full">Finalizar compra</RouterLink>
        <RouterLink to="/catalogo" class="btn btn-ghost full">Continuar comprando</RouterLink>
        <p class="safe">🔒 Compra segura · Nota fiscal · Garantia de {{ STORE.warrantyMonths }} meses</p>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { useCartStore } from '../../stores/cartStore'
import { STORE, brl, pix } from '../../lib/store'
const cart = useCartStore()
</script>

<style scoped>
.cart-page{padding:28px 20px 70px}
h1{font-size:clamp(1.5rem,2.6vw,2rem);font-weight:800;letter-spacing:-.02em;color:var(--ink);margin-bottom:20px}
h1 small{font-size:1rem;color:var(--ink-2);font-weight:600}
.cart-grid{display:grid;grid-template-columns:1fr 380px;gap:24px;align-items:start}
.lines{list-style:none;display:grid;gap:12px}
.line{display:grid;grid-template-columns:96px 1fr auto;gap:16px;padding:14px;align-items:center}
.l-img{width:96px;height:96px;border-radius:12px;background:#f1f4f6;display:grid;place-items:center;overflow:hidden;color:#b7c0ca;font-weight:800;text-decoration:none}
.l-img img{width:100%;height:100%;object-fit:contain}
.l-name{color:var(--ink);font-weight:700;text-decoration:none;line-height:1.3}.l-name:hover{color:var(--g-d)}
.l-info small{display:block;color:var(--ink-2);margin-top:2px}
.l-act{display:flex;align-items:center;gap:14px;margin-top:10px}
.qty{display:flex;align-items:center;border:1.5px solid var(--line);border-radius:10px;height:38px}
.qty button{width:34px;height:100%;border:0;background:none;font-size:1.1rem;color:var(--ink);cursor:pointer}
.qty span{min-width:24px;text-align:center;font-weight:800;color:var(--ink)}
.rm{border:0;background:none;color:var(--red);font-weight:700;cursor:pointer;font-size:.85rem}
.l-price{text-align:right}.l-price strong{display:block;font-size:1.2rem;color:var(--ink)}.l-price small,.l-price span{display:block;color:var(--ink-2);font-size:.78rem}
.sum{position:sticky;top:120px;padding:22px;display:flex;flex-direction:column;gap:10px}
.sum h2{font-size:1.15rem;font-weight:800;color:var(--ink)}
.row{display:flex;justify-content:space-between;color:var(--ink-2);font-size:.92rem}.row.g{color:var(--g-d);font-weight:700}
.tot{display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:12px;margin-top:4px;color:var(--ink)}
.tot strong{font-size:1.6rem;font-weight:800}
.alt{color:var(--ink-2);font-size:.86rem;text-align:right;margin-top:-6px}
.full{width:100%}.safe{text-align:center;font-size:.8rem;color:var(--ink-2);margin-top:4px}
@media (max-width:900px){.cart-grid{grid-template-columns:1fr}.sum{position:static}.line{grid-template-columns:72px 1fr}.l-img{width:72px;height:72px}.l-price{grid-column:2;text-align:left}}
</style>
