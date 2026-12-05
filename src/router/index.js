import { createRouter, createWebHistory, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import HomeView from '../views/Storefront/HomeView.vue'
import CatalogView from '../views/Storefront/CatalogView.vue'
import ProductDetailView from '../views/Storefront/ProductDetailView.vue'
import CartView from '../views/Storefront/CartView.vue'
import CheckoutView from '../views/Storefront/CheckoutView.vue'
import AuthView from '../views/Storefront/AuthView.vue'

const router = createRouter({
  history: import.meta.env.VITE_HASH ? createWebHashHistory() : createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/catalogo', name: 'catalog', component: CatalogView },
    { path: '/produto/:slug', name: 'product', component: ProductDetailView },
    { path: '/carrinho', name: 'cart', component: CartView },
    { path: '/checkout', name: 'checkout', component: CheckoutView },
    { path: '/jogo', name: 'jogo', component: () => import('../views/Storefront/GameView.vue'), meta: { title: 'DLS Hill Climb — Jogue e ganhe desconto' } },
    { path: '/entrar', name: 'login', component: AuthView },
    { path: '/admin/login', name: 'admin-login', component: () => import('../views/Admin/LoginAdminView.vue') },
    {
      path: '/admin',
      component: () => import('../layouts/AdminLayout.vue'),
      meta: { requiresAuth: true, requiresAdmin: true },
      children: [
        { path: '', redirect: '/admin/dashboard' },
        { path: 'dashboard', name: 'admin-dashboard', component: () => import('../views/Admin/DashboardView.vue') },
        { path: 'pedidos', name: 'admin-orders', component: () => import('../views/Admin/OrdersView.vue') },
        { path: 'produtos', name: 'admin-products', component: () => import('../views/Admin/ProductsView.vue') },
        { path: 'depoimentos', name: 'admin-testimonials', component: () => import('../views/Admin/TestimonialsView.vue') },
        { path: 'leads', name: 'admin-leads', component: () => import('../views/Admin/LeadsView.vue') },
        { path: 'frete', name: 'admin-shipping', component: () => import('../views/Admin/ShippingView.vue') },
        { path: 'banners', name: 'admin-banners', component: () => import('../views/Admin/BannersView.vue') },
        { path: 'clientes', name: 'admin-customers', component: () => import('../views/Admin/CustomersView.vue') },
      ],
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth) {
    try { await authStore.initAuth() } catch {}
  }

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    next('/admin/login')
  } else if (to.meta.requiresAdmin && !authStore.isSuperuser) {
    next('/admin/login')
  } else {
    next()
  }
})

export default router
