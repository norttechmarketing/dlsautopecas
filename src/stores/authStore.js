import { defineStore } from 'pinia'
import { supabase } from '../services/supabase'

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: null, session: null, token: null, loading: false, error: null, ready: false }),
  getters: {
    isAuthenticated: s => !!s.session,
    isSuperuser: s => !!s.user?.is_admin,
    userName: s => s.user?.full_name || s.session?.user?.email || ''
  },
  actions: {
    initAuth() {
      if (!this._init) this._init = this._doInit()
      return this._init
    },
    async _doInit() {
      const { data } = await supabase.auth.getSession()
      await this.setSession(data.session)
      supabase.auth.onAuthStateChange((_e, session) => { this.setSession(session) })
      this.ready = true
    },
    async setSession(session) {
      this.session = session; this.token = session?.access_token || null
      if (session) await this.fetchUser(); else this.user = null
    },
    async login(email, password) {
      this.loading = true; this.error = null
      try {
        const { data, error } = await supabase.auth.signInWithPassword({ email: String(email).trim(), password })
        if (error) throw error
        await this.setSession(data.session); return true
      } catch { this.error = 'E-mail ou senha inválidos.'; return false }
      finally { this.loading = false }
    },
    async register(name, _username, email, password) {
      this.loading = true; this.error = null
      try {
        const { data, error } = await supabase.auth.signUp({ email: String(email).trim(), password, options: { data: { full_name: name } } })
        if (error) throw error
        if (data.session) await this.setSession(data.session)
        return true
      } catch (e) { this.error = /registered/i.test(e.message) ? 'Este e-mail já está cadastrado.' : 'Erro ao criar conta. Verifique os dados.'; return false }
      finally { this.loading = false }
    },
    async loginWithGoogle() {
      await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin } })
    },
    async fetchUser() {
      const uid = this.session?.user?.id; if (!uid) return
      const { data } = await supabase.from('profiles').select('id, full_name, phone, cpf, is_admin').eq('id', uid).maybeSingle()
      this.user = data ? { ...data, email: this.session.user.email, first_name: data.full_name, is_superuser: data.is_admin } : null
    },
    async logout() { await supabase.auth.signOut(); this.user = null; this.session = null; this.token = null }
  }
})
