import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'

export interface AuthUser {
  token: string
  uuid: string
  userId: string
  client: string
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(
    JSON.parse(localStorage.getItem('auth_user') || 'null')
  )

  const isAuthenticated = computed(() => !!user.value?.token)
  const token = computed(() => user.value?.token ?? null)
  const client = computed(() => user.value?.client ?? '')

  async function login(userId: string, client: string, password: string) {
    const data = await authApi.login(userId, client, password)
    user.value = data
    localStorage.setItem('auth_user', JSON.stringify(data))
  }

  function logout() {
    user.value = null
    localStorage.removeItem('auth_user')
  }

  return { user, isAuthenticated, token, client, login, logout }
})
