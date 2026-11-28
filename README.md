# DLS Auto Peças — loja virtual

Vue 3 + Vite + Pinia, com back-end no Supabase (produtos, categorias, marcas, banners, pedidos e clientes).

## Rodar
```bash
npm ci
npm run dev
```
Variáveis (`.env` / `.env.production`): `VITE_SUPABASE_URL` e `VITE_SUPABASE_KEY` (chave publicável).

## Dados
- Produtos com `[EXEMPLO]` no nome são de demonstração: remover antes de lançar.
- Pedidos são criados pela função `create_order` no banco, que recalcula preços, desconto PIX e estoque.
- Configurações comerciais (WhatsApp, desconto PIX, garantia): `src/lib/store.js`.

## Deploy (Vercel)
Framework Vite, build `npm run build`, saída `dist`. Commits como `norttechmarketing`.
