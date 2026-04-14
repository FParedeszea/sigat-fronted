<template>
  <div class="min-h-screen bg-navy-900 flex items-center justify-center p-4">
    <div class="w-full max-w-sm">

      <!-- Logo -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-extrabold text-white tracking-tight">
          Casa Hogar <br><span class="text-brand-500">Divina Providencia</span>
        </h1>
        <p class="text-sm text-white/40 mt-1">Sistema de Gestión Administrativa</p>
      </div>

      <!-- Card -->
      <div class="bg-white rounded-2xl p-8 shadow-2xl">
        <h2 class="text-base font-semibold text-gray-900 mb-6">Iniciar sesión</h2>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="label">Usuario</label>
            <input v-model="form.username" type="text" class="input" placeholder="Tu nombre de usuario" autocomplete="username" />
          </div>
          <div>
            <label class="label">Contraseña</label>
            <input v-model="form.password" type="password" class="input" placeholder="••••••••" autocomplete="current-password" />
          </div>

          <p v-if="error" class="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {{ error }}
          </p>

          <button type="submit" class="btn-primary w-full justify-center py-2.5 mt-2" :disabled="loading">
            <span v-if="loading" class="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            <span>{{ loading ? 'Ingresando…' : 'Ingresar al Sistema' }}</span>
          </button>
        </form>

        <!-- Demo roles -->
        <div class="mt-6 pt-5 border-t border-gray-100">
          <p class="text-xs text-gray-400 text-center mb-3 uppercase tracking-wide">Acceso rápido</p>
          <div class="flex flex-wrap gap-2 justify-center">
            <button
              v-for="demo in demos" :key="demo.u"
              @click="fillDemo(demo)"
              class="text-xs px-3 py-1.5 rounded-full border border-gray-200 text-gray-500 hover:border-brand-500 hover:text-brand-500 transition-colors"
            >
              {{ demo.label }}
            </button>
          </div>
        </div>
      </div>

      <p class="text-center text-xs text-white/20 mt-6">Casa Hogar San Miguel © 2026</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import { useToast } from 'vue-toastification'

const router = useRouter()
const auth   = useAuthStore()
const toast  = useToast()

const form    = ref({ username: '', password: '' })
const error   = ref('')
const loading = ref(false)

const demos = [
  { u: 'admin', p: '1234', label: 'Administrador' },
  { u: 'maria', p: '1234', label: 'Administrativo' },
  { u: 'juan',  p: '1234', label: 'Operativo' },
]

function fillDemo(demo) {
  form.value.username = demo.u
  form.value.password = demo.p
}

async function handleLogin() {
  if (!form.value.username || !form.value.password) {
    error.value = 'Completa todos los campos.'
    return
  }
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.value)
    toast.success('Bienvenido al sistema')
    router.push('/dashboard')
  } catch (e) {
    error.value = e.response?.data?.message || 'Credenciales incorrectas.'
  } finally {
    loading.value = false
  }
}
</script>
