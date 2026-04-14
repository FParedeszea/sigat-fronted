<template>
  <header class="h-14 bg-white border-b border-gray-100 flex items-center justify-between px-6 flex-shrink-0">
    <div>
      <h1 class="text-sm font-semibold text-gray-900">{{ pageTitle }}</h1>
      <p class="text-xs text-gray-400">{{ formattedDate }}</p>
    </div>
    <div class="flex items-center gap-3">
      <!-- Breadcrumb -->
      <span class="text-xs text-gray-400 hidden sm:block">
        Dashboard / <span class="text-gray-600 font-medium">{{ pageTitle }}</span>
      </span>
      <!-- Avatar -->
      <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer">
        {{ auth.initials }}
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed }    from 'vue'
import { useRoute }    from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import dayjs from 'dayjs'
import 'dayjs/locale/es'
dayjs.locale('es')

const auth  = useAuthStore()
const route = useRoute()

const titles = {
  dashboard:   'Panel de Control',
  pacientes:   'Gestión de Pacientes',
  personal:    'Gestión de Personal',
  turnos:      'Turnos & Horarios',
  facturacion: 'Facturación',
  finanzas:    'Ingresos & Egresos',
  marketing:   'Marketing & Contactos',
  usuarios:    'Gestión de Usuarios',
}

const pageTitle    = computed(() => titles[route.name] || 'SIGAT')
const formattedDate = computed(() => dayjs().format('dddd D [de] MMMM, YYYY'))
</script>
