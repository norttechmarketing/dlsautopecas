// cupom ganho no jogo, guardado no navegador para aplicar no checkout
const KEY = 'dls-coupon'
export const getSavedCoupon = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null') } catch { return null } }
export const saveCoupon = c => { try { c ? localStorage.setItem(KEY, JSON.stringify(c)) : localStorage.removeItem(KEY) } catch {} }
