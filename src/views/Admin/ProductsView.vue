<template>
  <div>
    <div class="a-head"><div><h1>Produtos</h1><p>{{ list.length }} de {{ all.length }} produto(s)</p></div>
      <div class="a-tools">
        <input v-model="q" class="a-in" style="width:220px" placeholder="Buscar nome, SKU ou OEM">
        <select v-model="fCat" class="a-sel" style="width:180px"><option value="">Todas as categorias</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option></select>
        <button class="a-btn pri" @click="edit()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>Novo produto</button>
      </div></div>

    <div class="a-card a-scroll">
      <table class="a-tbl">
        <thead><tr><th></th><th>Produto</th><th>Categoria</th><th>Preço</th><th>Estoque</th><th>Destaque</th><th>Ativo</th></tr></thead>
        <tbody>
          <tr v-for="p in list" :key="p.id" class="click" @click="edit(p)">
            <td><img v-if="p.images?.[0]" :src="imgUrl(p.images[0])" class="a-thumb" alt=""><div v-else class="a-thumb ph">—</div></td>
            <td><b>{{ p.name }}</b><br><small class="mut">SKU {{ p.sku || '-' }} · {{ p.brand?.name || 'sem marca' }}</small></td>
            <td>{{ p.category?.name || '-' }}</td>
            <td><b>{{ brl(p.price) }}</b><br><small v-if="p.compare_at_price" class="mut"><s>{{ brl(p.compare_at_price) }}</s></small></td>
            <td><span class="a-pill" :class="p.stock < 1 ? 'bad' : p.stock <= 2 ? 'warn' : 'ok'">{{ p.stock }} un.</span></td>
            <td @click.stop><label class="a-sw"><input type="checkbox" :checked="p.featured" @change="quick(p, 'featured', $event.target.checked)"><span></span></label></td>
            <td @click.stop><label class="a-sw"><input type="checkbox" :checked="p.active" @change="quick(p, 'active', $event.target.checked)"><span></span></label></td>
          </tr>
          <tr v-if="!list.length"><td colspan="7" class="a-empty">{{ loading ? 'Carregando...' : 'Nenhum produto encontrado.' }}</td></tr>
        </tbody>
      </table>
    </div>

    <template v-if="f">
      <div class="a-drawer-bg" @click="close"></div>
      <form class="a-drawer" @submit.prevent="save">
        <header><h2>{{ f.id ? 'Editar produto' : 'Novo produto' }}</h2><button type="button" class="a-x" @click="close">✕</button></header>
        <div class="body">
          <section class="a-card a-sec">
            <h3>Fotos</h3>
            <div class="imgs">
              <div v-for="(u, i) in f.images" :key="u" class="im" :class="{ main: i === 0 }"><img :src="imgUrl(u)" alt=""><span v-if="i === 0">Principal</span>
                <div class="im-act"><button v-if="i" type="button" title="Tornar principal" @click="f.images.unshift(f.images.splice(i, 1)[0])">★</button><button type="button" title="Remover" @click="f.images.splice(i, 1)">✕</button></div></div>
              <label class="im add" :class="{ busy: uploading }"><input type="file" accept="image/*" multiple hidden @change="upload"><span>{{ uploading ? 'Enviando...' : '+ Adicionar fotos' }}</span></label>
            </div>
            <small class="mut">Use fotos quadradas com fundo branco. Elas são reduzidas automaticamente para 1200 px.</small>
          </section>

          <section class="a-card a-sec">
            <h3>Informações</h3>
            <div class="a-f"><label>Nome do produto *</label><input v-model="f.name" class="a-in" required @input="autoSlug"></div>
            <div class="a-grid2">
              <div class="a-f"><label>SKU</label><input v-model="f.sku" class="a-in"></div>
              <div class="a-f"><label>Código OEM</label><input v-model="f.oem_code" class="a-in"></div>
              <div class="a-f"><label>Categoria</label><select v-model="f.category_id" class="a-sel" @change="newCat"><option :value="null">-</option><option v-for="c in cats" :key="c.id" :value="c.id">{{ c.name }}</option><option value="__new">+ Nova categoria</option></select></div>
              <div class="a-f"><label>Marca</label><select v-model="f.brand_id" class="a-sel" @change="newBrand"><option :value="null">-</option><option v-for="b in brands" :key="b.id" :value="b.id">{{ b.name }}</option><option value="__new">+ Nova marca</option></select></div>
              <div class="a-f"><label>Condição</label><select v-model="f.condition" class="a-sel"><option value="usado">Usado</option><option value="recondicionado">Recondicionado</option><option value="novo">Novo</option></select></div>
              <div class="a-f"><label>Endereço na loja</label><input v-model="f.slug" class="a-in" required pattern="[a-z0-9-]+"></div>
            </div>
            <div class="a-f"><label>Descrição</label><textarea v-model="f.description" class="a-ta"></textarea></div>
          </section>

          <section class="a-card a-sec">
            <h3>Preço e estoque</h3>
            <div class="a-grid3">
              <div class="a-f"><label>Preço (cartão) *</label><input v-model.number="f.price" class="a-in" type="number" min="0" step="0.01" required></div>
              <div class="a-f"><label>Preço "de" (riscado)</label><input v-model.number="f.compare_at_price" class="a-in" type="number" min="0" step="0.01"></div>
              <div class="a-f"><label>Estoque *</label><input v-model.number="f.stock" class="a-in" type="number" min="0" step="1" required></div>
            </div>
            <small class="mut">No PIX: {{ brl(Math.round((f.price || 0) * 95) / 100) }} (5% de desconto automático).</small>
            <h4 class="dim-h">Embalagem para o frete (Melhor Envio)</h4>
            <div class="a-grid2 dims">
              <div class="a-f"><label>Peso (kg)</label><input v-model.number="f.weight_kg" class="a-in" type="number" min="0" step="0.01" placeholder="Ex.: 3,5"></div>
              <div class="a-f"><label>Altura (cm)</label><input v-model.number="f.height_cm" class="a-in" type="number" min="0" step="0.5"></div>
              <div class="a-f"><label>Largura (cm)</label><input v-model.number="f.width_cm" class="a-in" type="number" min="0" step="0.5"></div>
              <div class="a-f"><label>Comprimento (cm)</label><input v-model.number="f.length_cm" class="a-in" type="number" min="0" step="0.5"></div>
            </div>
            <small class="mut">Medidas da peça já embalada. Em branco, o frete usa a embalagem padrão configurada em Frete.</small>
            <div class="row"><label class="a-chk"><span class="a-sw"><input v-model="f.featured" type="checkbox"><span></span></span>Destaque na home</label><label class="a-chk"><span class="a-sw"><input v-model="f.active" type="checkbox"><span></span></span>Visível na loja</label></div>
          </section>

          <section class="a-card a-sec">
            <h3>Compatibilidade</h3>
            <div v-for="(c, i) in f.compatibilities" :key="i" class="cp">
              <input v-model="c.marca" class="a-in" placeholder="Montadora"><input v-model="c.modelo" class="a-in" placeholder="Modelo"><input v-model="c.motor" class="a-in" placeholder="Motor"><input v-model="c.anos" class="a-in" placeholder="2010-2016"><button type="button" class="a-x" @click="f.compatibilities.splice(i, 1)">✕</button>
            </div>
            <button type="button" class="a-btn sec sm" style="justify-self:start" @click="f.compatibilities.push({ marca: '', modelo: '', motor: '', anos: '' })">+ Adicionar veículo</button>
          </section>

          <section class="a-card a-sec">
            <h3>Especificações</h3>
            <div v-for="(s, i) in specs" :key="i" class="sp"><input v-model="s.k" class="a-in" placeholder="Ex.: Garantia"><input v-model="s.v" class="a-in" placeholder="Ex.: 3 meses"><button type="button" class="a-x" @click="specs.splice(i, 1)">✕</button></div>
            <button type="button" class="a-btn sec sm" style="justify-self:start" @click="specs.push({ k: '', v: '' })">+ Adicionar especificação</button>
          </section>
          <p v-if="err" class="err">{{ err }}</p>
        </div>
        <footer>
          <button v-if="f.id" type="button" class="a-btn dan" @click="remove">Excluir</button><span v-else></span>
          <div style="display:flex;gap:10px"><button type="button" class="a-btn sec" @click="close">Cancelar</button><button class="a-btn pri" :disabled="saving || uploading">{{ saving ? 'Salvando...' : 'Salvar produto' }}</button></div>
        </footer>
      </form>
    </template>
    <div v-if="toast" class="a-toast" :class="{ err: toastErr }">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { admin, brl, imgUrl, slugify } from '../../services/admin'
const all = ref([]), cats = ref([]), brands = ref([]), q = ref(''), fCat = ref(''), loading = ref(true)
const f = ref(null), specs = ref([]), saving = ref(false), uploading = ref(false), err = ref(''), toast = ref(''), toastErr = ref(false)
let slugTouched = false
const list = computed(() => { const t = q.value.trim().toLowerCase(); return all.value.filter(p => (!fCat.value || p.category_id === fCat.value) && (!t || [p.name, p.sku, p.oem_code].join(' ').toLowerCase().includes(t))) })
const flash = (m, e) => { toast.value = m; toastErr.value = !!e; setTimeout(() => (toast.value = ''), 2200) }
const load = async () => { loading.value = true; [all.value, cats.value, brands.value] = await Promise.all([admin.products(), admin.categories(), admin.brands()]); loading.value = false }
const edit = (p) => {
  err.value = ''; slugTouched = !!p
  f.value = p ? { id: p.id, name: p.name, slug: p.slug, sku: p.sku, oem_code: p.oem_code, category_id: p.category_id, brand_id: p.brand_id, condition: p.condition, description: p.description, price: Number(p.price), compare_at_price: p.compare_at_price != null ? Number(p.compare_at_price) : null, stock: p.stock, weight_kg: p.weight_kg != null ? Number(p.weight_kg) : null, height_cm: p.height_cm != null ? Number(p.height_cm) : null, width_cm: p.width_cm != null ? Number(p.width_cm) : null, length_cm: p.length_cm != null ? Number(p.length_cm) : null, featured: p.featured, active: p.active, images: [...(p.images || [])], compatibilities: JSON.parse(JSON.stringify(p.compatibilities || [])) }
    : { name: '', slug: '', sku: '', oem_code: '', category_id: null, brand_id: null, condition: 'usado', description: '', price: null, compare_at_price: null, stock: 1, weight_kg: null, height_cm: null, width_cm: null, length_cm: null, featured: false, active: true, images: [], compatibilities: [] }
  specs.value = Object.entries(p?.specs || { Garantia: '3 meses' }).map(([k, v]) => ({ k, v }))
}
const close = () => { f.value = null }
const autoSlug = () => { if (!f.value.id && !slugTouched) f.value.slug = slugify(f.value.name) }
const newCat = async () => {
  if (f.value.category_id !== '__new') return
  const name = prompt('Nome da nova categoria'); if (!name?.trim()) { f.value.category_id = null; return }
  try { const c = await admin.addCategory(name.trim()); cats.value.push(c); f.value.category_id = c.id } catch (x) { f.value.category_id = null; flash(/duplicate|unique/.test(x.message) ? 'Essa categoria já existe' : 'Não foi possível criar a categoria: ' + x.message, 1) }
}
const newBrand = async () => {
  if (f.value.brand_id !== '__new') return
  const name = prompt('Nome da nova marca'); if (!name?.trim()) { f.value.brand_id = null; return }
  try { const b = await admin.addBrand(name.trim()); brands.value.push(b); brands.value.sort((a, c) => a.name.localeCompare(c.name)); f.value.brand_id = b.id } catch { f.value.brand_id = null; flash('Marca já existe ou não pôde ser criada', 1) }
}
const shrink = file => new Promise(res => {
  const img = new Image(); img.onload = () => {
    // Recorta as bordas vazias (fundo da cor do canto) para a peça ficar centralizada
    const t = document.createElement('canvas'); t.width = img.width; t.height = img.height
    const tx = t.getContext('2d'); tx.drawImage(img, 0, 0)
    let box = { x: 0, y: 0, w: img.width, h: img.height }
    try {
      const d = tx.getImageData(0, 0, img.width, img.height).data, W = img.width, H = img.height
      const bg = [d[0], d[1], d[2]], far = i => Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) > 60
      let x0 = W, y0 = H, x1 = -1, y1 = -1
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (far((y * W + x) * 4)) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
      if (x1 > x0 && y1 > y0 && (x1 - x0) * (y1 - y0) > W * H * 0.04) {
        const m = Math.round(Math.max(x1 - x0, y1 - y0) * 0.06)
        x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(W - 1, x1 + m); y1 = Math.min(H - 1, y1 + m)
        box = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 }
      }
    } catch {}
    const s = Math.min(1, 1200 / Math.max(box.w, box.h)), c = document.createElement('canvas'); c.width = Math.round(box.w * s); c.height = Math.round(box.h * s)
    c.getContext('2d').drawImage(t, box.x, box.y, box.w, box.h, 0, 0, c.width, c.height); c.toBlob(b => res(new File([b], file.name.replace(/\.\w+$/, '') + '.webp', { type: 'image/webp' })), 'image/webp', 0.85); URL.revokeObjectURL(img.src)
  }; img.onerror = () => res(file); img.src = URL.createObjectURL(file)
})
const upload = async e => {
  uploading.value = true
  try { for (const file of e.target.files) f.value.images.push(await admin.upload(await shrink(file))) } catch (x) { flash('Falha ao enviar foto: ' + x.message, 1) }
  uploading.value = false; e.target.value = ''
}
const save = async () => {
  err.value = ''
  if (f.value.compare_at_price && f.value.compare_at_price <= f.value.price) { err.value = 'O preço "de" precisa ser maior que o preço de venda.'; return }
  saving.value = true
  const row = { ...f.value, specs: Object.fromEntries(specs.value.filter(s => s.k.trim()).map(s => [s.k.trim(), s.v.trim()])), compatibilities: f.value.compatibilities.filter(c => c.marca || c.modelo), compare_at_price: f.value.compare_at_price || null }
  for (const k of ['weight_kg', 'height_cm', 'width_cm', 'length_cm']) if (row[k] === '' || row[k] == null || isNaN(row[k])) row[k] = null
  if (!row.id) delete row.id
  try { await admin.saveProduct(row); flash('Produto salvo'); close(); load() }
  catch (x) { err.value = /duplicate|unique/.test(x.message) ? 'Já existe um produto com esse endereço ou SKU.' : 'Erro ao salvar: ' + x.message }
  saving.value = false
}
const remove = async () => {
  if (!confirm('Excluir este produto definitivamente? Para só esconder da loja, desligue "Visível na loja".')) return
  try { await admin.deleteProduct(f.value.id); flash('Produto excluído'); close(); load() } catch (x) { flash('Não foi possível excluir', 1) }
}
const quick = async (p, k, v) => { try { await admin.saveProduct({ id: p.id, [k]: v }); p[k] = v } catch { flash('Erro ao atualizar', 1) } }
onMounted(load)
</script>

<style scoped>
.mut{color:var(--a-ink2);font-size:.78rem}.ph{display:grid;place-items:center;color:#bbb}
.imgs{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:10px}
.im{position:relative;aspect-ratio:1;border:1px solid var(--a-line);border-radius:12px;overflow:hidden;background:#fff}
.im img{width:100%;height:100%;object-fit:contain;padding:6px}
.im.main{border:2px solid var(--a-g)}.im>span{position:absolute;left:6px;bottom:6px;font-size:.66rem;font-weight:800;background:var(--a-g);color:#fff;padding:3px 6px;border-radius:6px}
.im-act{position:absolute;top:6px;right:6px;display:flex;gap:4px;opacity:0;transition:opacity .2s}.im:hover .im-act{opacity:1}
.im-act button{width:26px;height:26px;border-radius:7px;border:0;background:rgba(15,23,32,.8);color:#fff;cursor:pointer;font-size:.8rem}
.im.add{display:grid;place-items:center;border-style:dashed;cursor:pointer;color:var(--a-gd);font-weight:700;font-size:.8rem;text-align:center;padding:8px}.im.add:hover{background:#f3fbf6}.im.add.busy{opacity:.6;pointer-events:none}
.row{display:flex;gap:24px;flex-wrap:wrap}
.cp{display:grid;grid-template-columns:1fr 1fr 1fr .8fr auto;gap:8px}.sp{display:grid;grid-template-columns:1fr 1fr auto;gap:8px}
.err{background:#fdecec;color:#c62828;padding:10px 12px;border-radius:10px;font-weight:600;font-size:.86rem;margin:0}
@media (max-width:720px){.cp{grid-template-columns:1fr 1fr}.cp .a-x{grid-column:2;justify-self:end}}
.dim-h{margin:16px 0 8px;font-size:.85rem;font-weight:800}.dims{grid-template-columns:repeat(4,1fr)!important}@media (max-width:640px){.dims{grid-template-columns:1fr 1fr!important}}
</style>
