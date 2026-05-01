import { defineStore } from 'pinia'
import { api } from '../boot/axios'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null,
    isAuthenticated: false,
    loading: false,
    mfaRequired: false,
    pendingUserId: null
  }),

  actions: {
    async login(credentials) {
      this.loading = true
      try {
        const response = await api.post('/api/auth/v1/login', credentials)
        
        if (response.data.status === 'mfa_required') {
          this.mfaRequired = true
          this.pendingUserId = response.data.user_id
          return { status: 'mfa_required' }
        }

        await this.fetchUser()
        return { status: 'success' }
      } catch (error) {
        this.isAuthenticated = false
        this.user = null
        throw error
      } finally {
        this.loading = false
      }
    },

    async verifyMfa(code) {
      this.loading = true
      try {
        await api.post('/api/auth/v1/login/totp', {
          user_id: this.pendingUserId,
          code: code
        })
        this.mfaRequired = false
        this.pendingUserId = null
        await this.fetchUser()
        return true
      } catch (error) {
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchUser() {
      try {
        const response = await api.get('/api/auth/v1/me')
        this.user = response.data
        this.isAuthenticated = true
      } catch (error) {
        this.user = null
        this.isAuthenticated = false
      }
    },

    async logout() {
      try {
        await api.post('/api/auth/v1/logout')
      } finally {
        this.user = null
        this.isAuthenticated = false
        this.mfaRequired = false
        this.pendingUserId = null
        document.cookie = 'JSESSIONID=; Max-Age=0; path=/;'
      }
    }
  }
})
