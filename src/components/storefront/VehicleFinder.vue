<template>
  <form class="vf" :class="{ compact }" @submit.prevent="go">
    <div class="vf-t">
      <span class="vf-ic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16V7a1 1 0 0 1 1-1h10v10"/><path d="M14 9h4l3 4v3h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg></span>
      <div><b>{{ saved ? 'Seu veículo' : 'Qual é o seu veículo?' }}</b><small>{{ saved ? 'Mostramos só as peças que servem nele' : 'Escolha e veja só as peças compatíveis' }}</small></div>
    </div>
    <div v-if="saved && !editing" class="vf-saved">
      <strong>{{ vLabel(saved) }}</strong>
      <button type="button" class="btn btn-primary" @click="go">Ver peças</button>
      <button type="button" class="lnk" @click="editing = true">Trocar</button>
    </div>
    <template v-else>
      <div class="field"><label for="vf-mk">Montadora</label><select id="vf-mk" v-model="marca" required @change="modelo = ''; ano = ''"><option value="" disabled>Selecione</option><option v-for="m in makers" :key="m">{{ m }}</option></select></div>
      <div class="field"><label for="vf-md">Modelo</label><select id="vf-md" v-model="modelo" :disabled="!marca" required @change="ano = ''"><option value="" disabled>Selecione</option><option v-for="m in models" :key="m">{{ m }}</option></select></div>
      <div class="field"><label for="vf-an">Ano</label><select id="vf-an" v-model="ano" :disabled="!modelo"><option value="">Qualquer ano</option><option v-for="y in years" :key="y" :value="y">{{ y }}</option></select></div>
      <button class="btn btn-primary" :disabled="!modelo">Ver peças compatíveis</button>
    </template>
  </form>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { vehicleOptions } from '../../services/supabase'
import { myVehicle as saved, saveVehicle, vLabel } from '../../lib/vehicle'
defineProps({ compact: Boolean })
const router = useRouter(), opts = ref([]), editing = ref(false)
const marca = ref(saved.value?.marca || ''), modelo = ref(saved.value?.modelo || ''), ano = ref(saved.value?.ano || '')
const makers = computed(() => [...new Set(opts.value.map(o => o.marca))].sort())
const models = computed(() => [...new Set(opts.value.filter(o => o.marca === marca.value).map(o => o.modelo))].sort())
const years = computed(() => {
  const rs = opts.value.filter(o => o.marca === marca.value && o.modelo === modelo.value && o.ano_ini)
  const ys = new Set(); rs.forEach(r => { for (let y = r.ano_ini; y <= (r.ano_fim || r.ano_ini); y++) ys.add(y) })
  return [...ys].sort((a, b) => b - a)
})
const go = () => {
  const v = editing.value || !saved.value ? { marca: marca.value, modelo: modelo.value, ano: ano.value ? +ano.value : null } : saved.value
  if (!v.marca || !v.modelo) return
  saveVehicle(v); editing.value = false
  router.push({ path: '/catalogo', query: { maker: v.marca, model: v.modelo, ...(v.ano ? { year: v.ano } : {}) } })
}
onMounted(async () => { opts.value = await vehicleOptions() })
</script>

<style scoped>
.vf{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;padding:20px 22px;border-radius:18px;background:linear-gradient(135deg,#0b1a12,#123524);color:#fff;box-shadow:0 14px 40px -18px rgba(0,80,40,.55)}
.vf-t{display:flex;align-items:center;gap:12px;flex:1 1 230px}
.vf-t b{display:block;font-size:1.08rem}.vf-t small{color:#a9c9b6;font-size:.82rem}
.vf-ic{display:grid;place-items:center;width:46px;height:46px;border-radius:12px;background:rgba(0,168,89,.18);color:#3ddc8a;flex:none}
.vf-ic svg{width:26px;height:26px;animation:vf-drive 2.8s ease-in-out infinite}
@keyframes vf-drive{0%,100%{transform:translateX(-2px)}50%{transform:translateX(2px)}}
.vf .field{flex:1 1 150px;display:flex;flex-direction:column;gap:5px}
.vf label{font-size:.72rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:#a9c9b6}
.vf select{height:46px;border-radius:12px;border:1.5px solid rgba(255,255,255,.14);background:rgba(255,255,255,.07);color:#fff;padding:0 12px;font:inherit}
.vf select:focus{outline:none;border-color:#3ddc8a}.vf select:disabled{opacity:.45}.vf option{color:#111}
.vf .btn{height:46px;white-space:nowrap}
.vf-saved{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.vf-saved strong{font-size:1.05rem;padding:10px 14px;border-radius:12px;background:rgba(255,255,255,.08)}
.lnk{background:none;border:0;color:#3ddc8a;font-weight:700;cursor:pointer;text-decoration:underline}
@media (prefers-reduced-motion:reduce){.vf-ic svg{animation:none}}
@media (max-width:640px){.vf .btn{width:100%}}
</style>
