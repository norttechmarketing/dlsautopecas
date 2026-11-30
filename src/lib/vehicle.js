// "Meu veículo": escolha do cliente salva no navegador
import { ref } from 'vue'
const KEY = 'dls-vehicle'
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }
export const myVehicle = ref(read())
export const saveVehicle = v => { myVehicle.value = v; try { v ? localStorage.setItem(KEY, JSON.stringify(v)) : localStorage.removeItem(KEY) } catch {} }
export const vLabel = v => v ? [v.marca, v.modelo, v.ano].filter(Boolean).join(' ') : ''
// a peça serve? true = confirmado, false = não consta, null = produto sem tabela
export function fits(p, v) {
  if (!v || !p) return null
  const list = p.compatibilities || []
  if (!list.length) return null
  return list.some(c => c.maker === v.marca && (!v.modelo || c.model === v.modelo) && (!v.ano || !c.start_year || (v.ano >= +c.start_year && v.ano <= +(c.end_year || c.start_year))))
}
