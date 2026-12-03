<template>
  <div>
    <div class="a-head"><div><h1>Banners</h1><p>Banners do topo da loja. Sem banners cadastrados, a loja mostra os 3 banners padrão.</p></div>
      <button class="a-btn pri" @click="edit()">+ Novo banner</button></div>

    <div class="bn-list">
      <article v-for="b in all" :key="b.id" class="a-card bn">
        <img :src="b.image_desktop" :alt="b.title">
        <div class="bn-b">
          <div><b>{{ b.title }}</b><small class="mut">Ordem {{ b.sort }} · {{ b.link || '/catalogo' }}<template v-if="b.ends_at"> · até {{ new Date(b.ends_at).toLocaleDateString('pt-BR') }}</template></small></div>
          <div class="bn-a"><span class="a-pill" :class="b.active ? 'ok' : 'done'">{{ b.active ? 'Ativo' : 'Pausado' }}</span><button class="a-btn sec sm" @click="edit(b)">Editar</button></div>
        </div>
      </article>
      <div v-if="!all.length" class="a-card a-empty">Nenhum banner cadastrado. A loja está usando os banners padrão.</div>
    </div>

    <template v-if="f">
      <div class="a-drawer-bg" @click="f = null"></div>
      <form class="a-drawer" @submit.prevent="save">
        <header><h2>{{ f.id ? 'Editar banner' : 'Novo banner' }}</h2><button type="button" class="a-x" @click="f = null">✕</button></header>
        <div class="body">
          <section class="a-card a-sec">
            <h3>Imagens</h3>
            <div class="a-f"><label>Computador (1920 × 640 px, proporção 3:1) *</label>
              <label class="up wide"><img v-if="f.image_desktop" :src="f.image_desktop" alt=""><span v-else>{{ busy === 'd' ? 'Enviando...' : 'Escolher imagem' }}</span><input type="file" accept="image/*" hidden @change="up($event, 'image_desktop', 'd')"></label></div>
            <div class="a-f"><label>Celular (1080 × 1080 px, quadrado, opcional)</label>
              <label class="up sq"><img v-if="f.image_mobile" :src="f.image_mobile" alt=""><span v-else>{{ busy === 'm' ? 'Enviando...' : 'Escolher imagem' }}</span><input type="file" accept="image/*" hidden @change="up($event, 'image_mobile', 'm')"></label></div>
          </section>
          <section class="a-card a-sec">
            <h3>Configuração</h3>
            <div class="a-f"><label>Título (para acessibilidade) *</label><input v-model="f.title" class="a-in" required></div>
            <div class="a-grid2">
              <div class="a-f"><label>Link ao clicar</label><input v-model="f.link" class="a-in" placeholder="/catalogo?category=turbo"></div>
              <div class="a-f"><label>Ordem</label><input v-model.number="f.sort" class="a-in" type="number"></div>
              <div class="a-f"><label>Começa em</label><input v-model="f.starts_at" class="a-in" type="date"></div>
              <div class="a-f"><label>Termina em</label><input v-model="f.ends_at" class="a-in" type="date"></div>
            </div>
            <label class="a-chk"><span class="a-sw"><input v-model="f.active" type="checkbox"><span></span></span>Banner ativo</label>
          </section>
        </div>
        <footer>
          <button v-if="f.id" type="button" class="a-btn dan" @click="remove">Excluir</button><span v-else></span>
          <button class="a-btn pri" :disabled="!f.image_desktop || !!busy">Salvar banner</button>
        </footer>
      </form>
    </template>
    <div v-if="toast" class="a-toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { admin } from '../../services/admin'
const all = ref([]), f = ref(null), busy = ref(''), toast = ref('')
const flash = m => { toast.value = m; setTimeout(() => (toast.value = ''), 2200) }
const load = async () => { all.value = await admin.banners() }
const d = v => v ? String(v).slice(0, 10) : ''
const edit = b => { f.value = b ? { ...b, starts_at: d(b.starts_at), ends_at: d(b.ends_at) } : { title: '', image_desktop: '', image_mobile: '', link: '/catalogo', sort: all.value.length + 1, active: true, starts_at: '', ends_at: '' } }
const up = async (e, k, tag) => { const file = e.target.files[0]; if (!file) return; busy.value = tag; try { f.value[k] = await admin.upload(file, 'banners') } catch (x) { flash('Falha no envio: ' + x.message) } busy.value = ''; e.target.value = '' }
const save = async () => {
  const row = { ...f.value, starts_at: f.value.starts_at || null, ends_at: f.value.ends_at ? f.value.ends_at + 'T23:59:59-03:00' : null, image_mobile: f.value.image_mobile || null }
  delete row.created_at; if (!row.id) delete row.id
  try { await admin.saveBanner(row); flash('Banner salvo'); f.value = null; load() } catch (x) { flash('Erro: ' + x.message) }
}
const remove = async () => { if (!confirm('Excluir este banner?')) return; await admin.deleteBanner(f.value.id); f.value = null; flash('Banner excluído'); load() }
onMounted(load)
</script>

<style scoped>
.bn-list{display:grid;gap:14px}
.bn{display:grid;grid-template-columns:340px 1fr;overflow:hidden}.bn img{width:100%;aspect-ratio:3/1;object-fit:cover;display:block}
.bn-b{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:16px 20px;flex-wrap:wrap}.bn-b small{display:block;margin-top:4px}
.bn-a{display:flex;align-items:center;gap:10px}.mut{color:var(--a-ink2);font-size:.8rem}
.up{display:grid;place-items:center;border:1.5px dashed var(--a-line);border-radius:12px;cursor:pointer;overflow:hidden;background:#fff;color:var(--a-gd);font-weight:700;font-size:.85rem}
.up:hover{border-color:var(--a-g)}.up.wide{aspect-ratio:3/1}.up.sq{aspect-ratio:1;max-width:200px}.up img{width:100%;height:100%;object-fit:cover}
@media (max-width:720px){.bn{grid-template-columns:1fr}}
</style>
