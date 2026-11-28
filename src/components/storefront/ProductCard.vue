<template>
  <article class="pc" :class="{ out: product.stock < 1 }">
    <RouterLink :to="`/produto/${product.slug}`" class="pc-media" :aria-label="product.name">
      <img v-if="img" :src="img" :alt="product.name" loading="lazy" decoding="async">
      <div v-else class="pc-ph" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="24" cy="24" r="9"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11.3 11.3l4.2 4.2M32.5 32.5l4.2 4.2M11.3 36.7l4.2-4.2M32.5 15.5l4.2-4.2"/></svg>
        <span>{{ product.category_name || 'Peça' }}</span>
      </div>
      <span v-if="discount" class="pc-badge off">-{{ discount }}%</span>
      <span v-else-if="product.featured" class="pc-badge hot">Destaque</span>
      <span v-if="product.stock > 0 && product.stock <= 2" class="pc-low">Últimas {{ product.stock }} un.</span>
    </RouterLink>
    <div class="pc-body">
      <span class="pc-meta">{{ product.brand_name }}<template v-if="product.oem_code"> · OEM {{ product.oem_code }}</template></span>
      <RouterLink :to="`/produto/${product.slug}`" class="pc-name">{{ product.name }}</RouterLink>
      <span v-if="compat" class="pc-compat">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 13l4 4L19 7"/></svg>{{ compat }}
      </span>
      <div class="pc-price">
        <s v-if="discount">{{ brl(product.compare_at_price) }}</s>
        <strong>{{ brl(pix(product.price)) }}</strong>
        <small>no PIX ou depósito <em>({{ Math.round(STORE.pixDiscount * 100) }}% off)</em></small>
        <span class="pc-card">ou {{ brl(product.price) }} no cartão</span>
      </div>
      <button class="btn btn-primary pc-add" type="button" :disabled="product.stock < 1" @click="add">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></svg>
        {{ product.stock < 1 ? 'Esgotado' : 'Adicionar' }}
      </button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { useCartStore } from '../../stores/cartStore'
import { STORE, brl, pix, off, cartItem } from '../../lib/store'
const props = defineProps({ product: { type: Object, required: true } })
const cart = useCartStore()
const img = computed(() => props.product.images?.[0]?.image)
const discount = computed(() => off(props.product.price, props.product.compare_at_price))
const compat = computed(() => { const c = props.product.compatibilities?.[0]; return c ? `${c.maker} ${c.model}${c.engine ? ' · ' + c.engine : ''}` : '' })
const add = () => cart.addItem(cartItem(props.product, 1))
</script>
