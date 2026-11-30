// Configurações comerciais da loja (ajuste aqui)
export const STORE = {
  name: 'DLS Auto Peças',
  whatsapp: '', // CONFIRMAR: DDI+DDD+número, ex.: 5547999999999
  pixDiscount: 0.05,
  maxInstallments: 10, // parcelas sem juros no cartão (taxa do Asaas fica com a loja)
  minInstallment: 50, // valor mínimo de cada parcela (R$)
  warrantyMonths: 3,
  address: 'Rua São Paulo, 3339 - Joinville - SC'
}
export const brl = v => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0)
export const pix = v => Math.round(Number(v) * (1 - STORE.pixDiscount) * 100) / 100
export const off = (price, compare) => (compare && compare > price ? Math.round((1 - price / compare) * 100) : 0)
export const waLink = msg => STORE.whatsapp ? `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(msg)}` : null
export const cartItem = (p, quantity = 1) => ({ id: p.id, slug: p.slug, name: p.name, price: p.price, image: p.images?.[0]?.image || null, sku: p.sku, stock: p.stock, quantity })
export const installments = v => { const n = Math.max(1, Math.min(STORE.maxInstallments, Math.floor(Number(v) / STORE.minInstallment))); return { n, each: Math.round(Number(v) / n * 100) / 100 } }
