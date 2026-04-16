import { defineStore } from 'pinia'
export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as any | null,
    token: null as string | null,
  }),
  actions: {
    async login(email: string, password: string) {
      console.log('🔐 Store: Attempting login for', email)
      try {
        const data = await $fetch('/api/auth/login', {
          method: 'POST',
          body: { email, password },
        })
        console.log('✅ Store: Login successful, setting user and token')
        this.user = data.user
        this.token = data.token
        localStorage.setItem('auth_token', data.token)
        console.log('✅ Store: Token saved to localStorage')
      } catch (err) {
        console.error('❌ Store: Login failed', err)
        throw err
      }
    },
    async register(email: string, password: string, name: string) {
      const data = await $fetch('/api/auth/register', {
        method: 'POST',
        body: { email, password, name },
      })
      this.user = data.user
      this.token = data.token
      localStorage.setItem('auth_token', data.token)
    },
    async logout() {
      this.user = null
      this.token = null
      localStorage.removeItem('auth_token')
    },
    async fetchUser() {
      const token = localStorage.getItem('auth_token')
      if (!token) return
      try {
        const user = await $fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` },
        })
        this.user = user
        this.token = token
      } catch (error) {
        this.logout()
      }
    },
    async updateProfile(data: any) {
      const token = localStorage.getItem('auth_token')
      if (!token) throw new Error('Not authenticated')
      const updatedUser = await $fetch('/api/users/me', {
        method: 'PUT',
        body: data,
        headers: { Authorization: `Bearer ${token}` },
      })
      this.user = updatedUser
      return updatedUser
    },
  },
  getters: {
    isAuthenticated: (state) => !!state.user,
    authHeader: (state) => ({ Authorization: `Bearer ${state.token}` }),
  },
})