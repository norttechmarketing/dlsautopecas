<template>
  <article class="pc" :class="{ out: product.stock < 1 }">
    <div class="pc-media">
      <RouterLink :to="`/produto/${product.slug}`" class="pc-img" :aria-label="displayName">
        <img v-if="img" :src="img" :alt="displayName" loading="lazy" decoding="async">
        <span v-else class="pc-ph">{{ product.category_name || 'Peça' }}</span>
      </RouterLink>
      <span v-if="badge" class="pc-badge" :class="badge.c">{{ badge.t }}</span>
      <button class="pc-fav" type="button" :class="{ on: fav }" :aria-pressed="fav" :aria-label="fav ? 'Remover dos favoritos' : 'Salvar nos favoritos'" @click="toggleFav">
        <svg viewBox="0 0 24 24" :fill="fav ? 'currentColor' : 'none'" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 3 5 6.6 5c2.1 0 3.6 1.2 5.4 3 1.8-1.8 3.3-3 5.4-3C21 5 23.1 8.6 21.6 11.9 19.5 16.4 12 21 12 21z"/></svg>
      </button>
      <button class="pc-add" type="button" :disabled="product.stock < 1" :class="{ added }" @click="add">
        <svg v-if="!added" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6h15l-1.5 9h-12z"/><path d="M6 6 5 3H2"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/></svg>
        <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M5 13l4 4L19 7"/></svg>
        <span>{{ product.stock < 1 ? 'Esgotado' : added ? 'Adicionado' : 'Adicionar' }}</span>
      </button>
    </div>
    <div class="pc-body">
      <span class="pc-cat">{{ product.category_name }}</span>
      <RouterLink :to="`/produto/${product.slug}`" class="pc-name">{{ displayName }}</RouterLink>
      <span v-if="compat" class="pc-compat">{{ compat }}</span>
      <div class="pc-price"><strong>{{ brl(product.price) }}</strong><s v-if="discount">{{ brl(product.compare_at_price) }}</s></div>
      <span class="pc-pix">{{ brl(pix(product.price)) }} no PIX</span>
      <span v-if="inst.n > 1" class="pc-inst">ou {{ inst.n }}x de {{ brl(inst.each) }} sem juros</span>
      <span v-if="fit" class="pc-fit">✓ Serve no seu veículo</span>
    </div>
  </article>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useCartStore } from '../../stores/cartStore'
import { brl, pix, off, cartItem, installments } from '../../lib/store'
import { myVehicle, fits } from '../../lib/vehicle'
const props = defineProps({ product: { type: Object, required: true } })
const cart = useCartStore()
const inst = computed(() => installments(props.product.price))
const fit = computed(() => fits(props.product, myVehicle.value))
const displayName = computed(() => props.product.name.replace(/^\[EXEMPLO\]\s*/, ''))
const img = computed(() => props.product.images?.[0]?.image)
const discount = computed(() => off(props.product.price, props.product.compare_at_price))
const compat = computed(() => { const c = props.product.compatibilities?.[0]; return c ? `${c.maker} ${c.model}` : '' })
const badge = computed(() => props.product.stock < 1 ? { t: 'Esgotado', c: 'out' } : props.product.stock <= 2 ? { t: 'Últimas unidades', c: 'low' } : props.product.featured ? { t: 'Destaque', c: 'hot' } : discount.value ? { t: `-${discount.value}%`, c: 'off' } : null)
const KEY = 'dls-favs'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] } }
const fav = ref(read().includes(props.product.id))
const toggleFav = () => { const l = read().filter(x => x !== props.product.id); if (!fav.value) l.push(props.product.id); fav.value = !fav.value; try { localStorage.setItem(KEY, JSON.stringify(l)) } catch {} }
const added = ref(false); let t
const add = () => { cart.addItem(cartItem(props.product, 1)); added.value = true; clearTimeout(t); t = setTimeout(() => (added.value = false), 1600) }
</script>
