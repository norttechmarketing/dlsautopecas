<template>
  <div class="adm lg">
    <form class="lg-card a-card" @submit.prevent="submit">
      <img :src="logo" alt="DLS Auto Peças" class="lg-logo">
      <h1>Painel administrativo</h1>
      <p>Entre com o e-mail e a senha de administrador.</p>
      <div class="a-f"><label for="em">E-mail</label><input id="em" v-model.trim="email" class="a-in" type="email" autocomplete="username" required></div>
      <div class="a-f"><label for="pw">Senha</label><div class="pw"><input id="pw" v-model="password" class="a-in" :type="show ? 'text' : 'password'" autocomplete="current-password" required><button type="button" @click="show = !show">{{ show ? 'Ocultar' : 'Mostrar' }}</button></div></div>
      <p v-if="err" class="err" role="alert">{{ err }}</p>
      <button class="a-btn pri big" :disabled="loading">{{ loading ? 'Entrando...' : 'Entrar' }}</button>
      <RouterLink to="/" class="back">← Voltar para a loja</RouterLink>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import logo from '../../assets/logo-dls.webp'
import '../../assets/admin.css'
const auth = useAuthStore(), router = useRouter()
const email = ref(''), password = ref(''), show = ref(false), err = ref(''), loading = ref(false)
const submit = async () => {
  err.value = ''; loading.value = true
  const ok = await auth.login(email.value, password.value)
  if (ok && !auth.isSuperuser) { await auth.logout(); err.value = 'Esta conta não tem acesso ao painel.' }
  else if (!ok) err.value = 'E-mail ou senha inválidos.'
  else router.replace('/admin/dashboard')
  loading.value = false
}
</script>

<style scoped>
.lg{display:grid;place-items:center;padding:24px;background:radial-gradient(80% 80% at 20% 0,#00783f 0,#0b1a12 60%)}
.lg-card{width:min(420px,100%);padding:34px 30px;display:grid;gap:16px;box-shadow:0 30px 80px -20px rgba(0,0,0,.5)}
.lg-logo{width:170px;justify-self:center;filter:drop-shadow(0 2px 6px rgba(0,0,0,.25));background:#00a859;padding:10px 16px;border-radius:12px;box-sizing:content-box}
h1{font-size:1.4rem;font-weight:800;text-align:center}p{color:var(--a-ink2);text-align:center;font-size:.9rem;margin-top:-8px}
.pw{position:relative}.pw button{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:none;color:var(--a-gd);font-weight:700;font-size:.78rem;cursor:pointer}
.err{background:#fdecec;color:#c62828;padding:10px 12px;border-radius:10px;font-weight:600;font-size:.86rem;text-align:left;margin:0}
.big{height:48px;font-size:.95rem}.back{text-align:center;color:var(--a-ink2);font-size:.85rem;text-decoration:none}.back:hover{color:var(--a-gd)}
</style>
