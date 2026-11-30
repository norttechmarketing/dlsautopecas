<template>
  <article class="pc" :class="{ out: product.stock < 1 }">
    <RouterLink :to="`/produto/${product.slug}`" class="pc-media" :aria-label="displayName">
      <img v-if="img" :src="img" :alt="displayName" loading="lazy" decoding="async">
      <div v-else class="pc-ph" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="24" cy="24" r="9"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6"/></svg><span>{{ product.category_name || 'Peça' }}</span></div>
      <div class="pc-tags">
        <span v-if="discount" class="pc-badge off">-{{ discount }}%</span>
        <span v-if="product.featured" class="pc-badge hot">★ Destaque</span>
        <span v-if="demo" class="pc-badge demo">Exemplo</span>
      </div>
      <span class="pc-view">Ver detalhes</span>
    </RouterLink>
    <button class="pc-fav" type="button" :class="{ on: fav }" :aria-pressed="fav" :aria-label="fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'" @click="toggleFav">
      <svg viewBox="0 0 24 24" :fill="fav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2.1 0 3.6 1.2 5.4 3 1.8-1.8 3.3-3 5.4-3C21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z"/></svg>
    </button>

    <div class="pc-body">
      <div class="pc-top">
        <span class="pc-brand">{{ product.brand_name }}</span>
        <span v-if="product.category_name" class="pc-cat">{{ product.category_name }}</span>
      </div>
      <RouterLink :to="`/produto/${product.slug}`" class="pc-name">{{ displayName }}</RouterLink>
      <span v-if="product.oem_code" class="pc-oem">Código OEM <b>{{ product.oem_code }}</b></span>

      <div v-if="compat" class="pc-compat" :title="'Compatível com ' + compat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 13h2l2-5h10l2 5h2v4h-2a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H3z"/></svg>
        <span>{{ compat }}</span>
      </div>

      <div class="pc-price">
        <s v-if="discount">{{ brl(product.compare_at_price) }}</s>
        <div class="pc-pix"><strong>{{ brl(pix(product.price)) }}</strong><span class="pc-pix-tag">PIX</span></div>
        <span class="pc-card">ou <b>{{ brl(product.price) }}</b> no cartão</span>
        <span v-if="saving > 0" class="pc-save">Economize {{ brl(saving) }}</span>
      </div>

      <div class="pc-stock" :class="stockClass"><i></i>{{ stockText }}</div>

      <button class="pc-add" type="button" :disabled="product.stock < 1" :class="{ added }" @click="add">
        <svg v-if="!added" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 13l4 4L19 7"/></svg>
        {{ product.stock < 1 ? 'Esgotado' : added ? 'Adicionado' : 'Adicionar ao carrinho' }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore } from '../../stores/cartStore'
import { brl, pix, off, cartItem } from '../../lib/store'
const props = defineProps({ product: { type: Object, required: true } })
const cart = useCartStore()
const demo = computed(() => /^\[EXEMPLO\]\s*/.test(props.product.name))
const displayName = computed(() => props.product.name.replace(/^\[EXEMPLO\]\s*/, ''))
const img = computed(() => props.product.images?.[0]?.image)
const discount = computed(() => off(props.product.price, props.product.compare_at_price))
const saving = computed(() => props.product.compare_at_price ? Math.round((props.product.compare_at_price - pix(props.product.price)) * 100) / 100 : 0)
const compat = computed(() => { const c = props.product.compatibilities?.[0]; return c ? `${c.maker} ${c.model}${c.engine ? ' · ' + c.engine : ''}` : '' })
const stockClass = computed(() => props.product.stock < 1 ? 'out' : props.product.stock <= 2 ? 'low' : 'ok')
const stockText = computed(() => props.product.stock < 1 ? 'Esgotado' : props.product.stock <= 2 ? `Últimas ${props.product.stock} unidades` : 'Pronta entrega')
const KEY = 'dls-favs'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const fav = ref(read().includes(props.product.id))
const toggleFav = () => { const l = read().filter(x => x !== props.product.id); if (!fav.value) l.push(props.product.id); fav.value = !fav.value; try { localStorage.setItem(KEY, JSON.stringify(l)) } catch {} }
const added = ref(false); let t
const add = () => { cart.addItem(cartItem(props.product, 1)); added.value = true; clearTimeout(t); t = setTimeout(() => (added.value = false), 1600) }
</script>
