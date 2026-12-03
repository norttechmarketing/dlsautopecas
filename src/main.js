import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

const app = createApp(App)

const observer = new IntersectionObserver(
  (entries, observerInstance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('enter-animation')
        observerInstance.unobserve(entry.target)
      }
    })
  },
  {
    threshold: 0.15
  }
)

app.directive('animate', {
  mounted(el) {
    el.classList.add('before-enter-animation')
    observer.observe(el)
  },
  unmounted(el) {
    observer.unobserve(el)
  }
})

// v-reveal: aparece suavemente ao rolar. v-reveal="2" = atraso escalonado (x 80ms)
const rv = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('rv-in'); rv.unobserve(e.target) } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }) : null
app.directive('reveal', {
  mounted(el, b) { if (!rv) return; el.classList.add('rv'); el.style.setProperty('--rv-d', `${(Number(b.value) || 0) * 80}ms`); rv.observe(el) },
  unmounted(el) { rv?.unobserve(el) }
})

app.use(createPinia())
app.use(router)

app.mount('#app')

// abertura animada: some quando o site está pronto (mínimo ~2,2s para a animação completar)
{
  const sp = document.getElementById('splash')
  if (sp) {
    const min = matchMedia('(prefers-reduced-motion: reduce)').matches ? 300 : 2200
    const wait = Math.max(0, min - performance.now())
    router.isReady().then(() => setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 800) }, wait))
  }
}