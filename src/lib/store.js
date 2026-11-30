// Configurações comerciais da loja (ajuste aqui)
export const STORE = {
  name: 'DLS Auto Peças',
  whatsapp: '554799997315',
  whatsappLabel: '(47) 9999-7315',
  email: 'comerciodlsautopeca@gmail.com',
  instagram: 'https://www.instagram.com/dls_autopecas/',
  facebook: 'https://www.facebook.com/people/dls-auto-pe%C3%A7as/61568975219116/',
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
// mensagem padrão dos botões gerais de WhatsApp
export const WA_HELLO = 'Olá, DLS Auto Peças! 👋\nVim pelo site e preciso de ajuda para encontrar uma peça.\n\nVeículo (marca/modelo/ano): \nPeça que procuro: '
