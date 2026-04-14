import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authService } from '@/services/index'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  // ── State ──────────────────────────────────────────────────
  const token = ref(localStorage.getItem('sigat_token') || null)
  const user  = ref(JSON.parse(localStorage.getItem('sigat_user') || 'null'))

  // ── Getters ────────────────────────────────────────────────
  const isAuthenticated = computed(() => !!token.value)
  const isAdmin         = computed(() => user.value?.rol === 'Administrador')
  const isAdminOper     = computed(() => ['Administrador','Administrativo'].includes(user.value?.rol))
  const roleName        = computed(() => user.value?.rol || '')
  const userName        = computed(() => user.value?.nombres || '')
  const initials        = computed(() => {
    if (!user.value) return '?'
    return `${user.value.nombres?.[0] || ''}${user.value.apellidos?.[0] || ''}`.toUpperCase()
  })

  // ── Actions ────────────────────────────────────────────────
  async function login(credentials) {
    const { data } = await authService.login(credentials)
    token.value = data.token
    user.value  = data.user
    localStorage.setItem('sigat_token', data.token)
    localStorage.setItem('sigat_user',  JSON.stringify(data.user))
    return data
  }

  async function logout() {
    try { await authService.logout() } catch {}
    token.value = null
    user.value  = null
    localStorage.removeItem('sigat_token')
    localStorage.removeItem('sigat_user')
    router.push('/login')
  }

  async function fetchMe() {
    const { data } = await authService.me()
    user.value = data.data
    localStorage.setItem('sigat_user', JSON.stringify(data.data))
  }

  function canAccess(requiredRoles) {
    if (!user.value) return false
    return requiredRoles.includes(user.value.rol)
  }

  return { token, user, isAuthenticated, isAdmin, isAdminOper, roleName, userName, initials, login, logout, fetchMe, canAccess }
})
