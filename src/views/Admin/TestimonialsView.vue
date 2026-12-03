<template>
  <div>
    <div class="a-head"><div><h1>Depoimentos</h1><p>Avaliações reais de clientes (WhatsApp, Google, Instagram). A seção aparece na página inicial quando houver ao menos 1 ativo.</p></div>
      <button class="a-btn pri" @click="edit()">+ Novo depoimento</button></div>

    <div class="t-grid">
      <article v-for="t in all" :key="t.id" class="a-card t-card" :class="{ off: !t.active }">
        <div class="t-top"><span class="av">{{ ini(t.name) }}</span><div><b>{{ t.name }}</b><small>{{ [t.vehicle, t.city].filter(Boolean).join(' · ') }}</small></div><span class="st">{{ '★'.repeat(t.rating) }}</span></div>
        <p>“{{ t.text }}”</p>
        <div class="t-ft"><span class="a-pill" :class="t.active ? 'ok' : 'done'">{{ t.active ? 'No site' : 'Oculto' }}</span><small>via {{ SRC[t.source] || t.source }}</small><button class="a-btn sec sm" @click="edit(t)">Editar</button></div>
      </article>
      <div v-if="!all.length" class="a-card a-empty">Nenhum depoimento ainda. Copie avaliações reais que os clientes mandaram no WhatsApp ou deixaram no Google e cadastre aqui.</div>
    </div>

    <template v-if="f">
      <div class="a-drawer-bg" @click="f = null"></div>
      <form class="a-drawer" @submit.prevent="save">
        <header><h2>{{ f.id ? 'Editar depoimento' : 'Novo depoimento' }}</h2><button type="button" class="a-x" @click="f = null">✕</button></header>
        <div class="body">
          <section class="a-card a-sec">
            <div class="a-grid2">
              <div class="a-f"><label>Nome do cliente *</label><input v-model="f.name" class="a-in" required maxlength="80" placeholder="Ex.: Marcos R."></div>
              <div class="a-f"><label>Cidade</label><input v-model="f.city" class="a-in" placeholder="Joinville/SC"></div>
              <div class="a-f"><label>Veículo</label><input v-model="f.vehicle" class="a-in" placeholder="Volvo FH 2015"></div>
              <div class="a-f"><label>Origem</label><select v-model="f.source" class="a-sel"><option v-for="(l, k) in SRC" :key="k" :value="k">{{ l }}</option></select></div>
            </div>
            <div class="a-f"><label>Depoimento * ({{ f.text.length }}/600)</label><textarea v-model="f.text" class="a-ta" rows="5" required minlength="10" maxlength="600"></textarea></div>
            <div class="a-grid2">
              <div class="a-f"><label>Nota</label><div class="stars"><button v-for="n in 5" :key="n" type="button" :class="{ on: n <= f.rating }" @click="f.rating = n">★</button></div></div>
              <div class="a-f"><label>Ordem</label><input v-model.number="f.sort" type="number" class="a-in"></div>
            </div>
            <div class="a-f"><label>Foto do cliente (opcional)</label>
              <label class="up"><img v-if="f.photo_url" :src="f.photo_url" alt=""><span v-else>{{ busy ? 'Enviando...' : 'Escolher foto' }}</span><input type="file" accept="image/*" hidden @change="up"></label></div>
            <label class="a-chk"><span class="a-sw"><input v-model="f.active" type="checkbox"><span></span></span>Mostrar no site</label>
            <p class="hint">Use somente avaliações reais, com autorização do cliente.</p>
          </section>
        </div>
        <footer><button v-if="f.id" type="button" class="a-btn dan" @click="remove">Excluir</button><span v-else></span><button class="a-btn pri" :disabled="busy">Salvar</button></footer>
      </form>
    </template>
    <div v-if="toast" class="a-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { admin } from '../../services/admin'
const SRC = { whatsapp: 'WhatsApp', google: 'Google', instagram: 'Instagram', facebook: 'Facebook', loja: 'Na loja' }
const all = ref([]), f = ref(null), busy = ref(false), toast = ref('')
const flash = m => { toast.value = m; setTimeout(() => (toast.value = ''), 2200) }
const ini = n => String(n || '?').split(' ').map(x => x[0]).slice(0, 2).join('').toUpperCase()
const load = async () => { try { all.value = await admin.testimonials() } catch (e) { flash('Erro: ' + e.message) } }
const edit = t => { f.value = t ? { ...t } : { name: '', city: '', vehicle: '', text: '', rating: 5, source: 'whatsapp', photo_url: '', active: true, sort: 0 } }
const up = async e => { const file = e.target.files[0]; if (!file) return; busy.value = true; try { f.value.photo_url = await admin.upload(file, 'depoimentos') } catch (x) { flash('Falha no envio: ' + x.message) } busy.value = false }
const save = async () => { const row = { ...f.value, photo_url: f.value.photo_url || null }; delete row.created_at; if (!row.id) delete row.id
  try { await admin.saveTestimonial(row); flash('Depoimento salvo'); f.value = null; load() } catch (x) { flash('Erro: ' + x.message) } }
const remove = async () => { if (!confirm('Excluir este depoimento?')) return; await admin.deleteTestimonial(f.value.id); f.value = null; flash('Excluído'); load() }
onMounted(load)
</script>

<style scoped>
.t-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:14px}
.t-card{padding:18px;display:flex;flex-direction:column;gap:12px}.t-card.off{opacity:.55}
.t-top{display:flex;align-items:center;gap:10px}.t-top small{display:block;color:var(--a-ink2);font-size:.76rem}
.av{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--a-g);color:#fff;font-weight:800;font-size:.85rem;flex:none}
.st{margin-left:auto;color:#f5a623;letter-spacing:1px}.t-card p{font-size:.9rem;line-height:1.5;flex:1}
.t-ft{display:flex;align-items:center;gap:10px}.t-ft small{color:var(--a-ink2);font-size:.76rem;margin-right:auto}
.stars{display:flex;gap:4px}.stars button{background:none;border:0;font-size:1.7rem;color:#ddd;cursor:pointer;line-height:1}.stars .on{color:#f5a623}
.up{display:grid;place-items:center;width:96px;height:96px;border-radius:50%;border:1.5px dashed var(--a-line);cursor:pointer;overflow:hidden;font-size:.75rem;font-weight:700;color:var(--a-gd);text-align:center}
.up img{width:100%;height:100%;object-fit:cover}.hint{font-size:.78rem;color:var(--a-ink2);margin-top:8px}
</style>
