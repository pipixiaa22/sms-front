import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { authApi } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const user = ref<User | null>(null)
  const token = ref<string>(localStorage.getItem('token') || '')

  const isLoggedIn = computed(() => !!user.value)
  const initialized = ref(false)

  const login = (userData: User, userToken: string) => {
    user.value = userData
    token.value = userToken
    localStorage.setItem('token', userToken)
  }

  const logout = () => {
    user.value = null
    token.value = ''
    localStorage.removeItem('token')
  }

  const updateUser = (userData: Partial<User>) => {
    if (user.value) {
      user.value = { ...user.value, ...userData }
    }
  }

  return {
    user,
    token,
    isLoggedIn,
    initialized,
    login,
    logout,
    updateUser,
    async restoreSession() {
      if (initialized.value) return
      try {
        const profile = await authApi.getProfile()
        if (profile && profile.id) {
          user.value = { ...profile, token: token.value }
        }
      } catch (e) {
        user.value = null
        token.value = ''
        localStorage.removeItem('token')
      } finally {
        initialized.value = true
      }
    }
  }
})