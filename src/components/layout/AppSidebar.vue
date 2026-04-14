<template>
  <aside class="w-60 flex-shrink-0 bg-navy-900 flex flex-col h-full overflow-y-auto">

    <!-- Logo -->
    <div class="px-5 py-5 border-b border-white/8">
      <div class="text-lg font-extrabold tracking-tight text-white">
        SI<span class="text-brand-500">GAT</span>
      </div>
      <div class="text-xs text-white/30 mt-0.5">Casa Hogar San Miguel</div>
    </div>

    <!-- User -->
    <div class="flex items-center gap-3 px-5 py-4 border-b border-white/8">
      <div class="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        {{ auth.initials }}
      </div>
      <div class="min-w-0">
        <p class="text-sm font-semibold text-white truncate">{{ auth.userName }}</p>
        <span class="text-[10px] text-white/40 bg-white/10 px-2 py-0.5 rounded-full">{{ auth.roleName }}</span>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="flex-1 px-3 py-4 space-y-0.5">
      <template v-for="item in visibleMenu" :key="item.id || item.section">
        <!-- Section label -->
        <div v-if="item.section" class="text-[10px] font-semibold uppercase tracking-widest text-white/25 px-3 pt-4 pb-1">
          {{ item.section }}
        </div>

        <!-- Nav item -->
        <RouterLink
          v-else
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item.to) }"
        >
          <component :is="item.icon" class="w-4 h-4 flex-shrink-0" />
          <span class="flex-1">{{ item.label }}</span>
          <span v-if="item.badge" class="text-[10px] bg-brand-500 text-white px-1.5 py-0.5 rounded-full font-bold">
            {{ item.badge }}
          </span>
        </RouterLink>
      </template>
    </nav>

    <!-- Logout -->
    <div class="px-3 py-3 border-t border-white/8">
      <button @click="auth.logout()" class="nav-link w-full text-red-400 hover:text-red-300 hover:bg-red-500/10">
        <ArrowRightOnRectangleIcon class="w-4 h-4" />
        <span>Cerrar sesión</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed }    from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store'
import {
  Squares2X2Icon, UserGroupIcon, UsersIcon, CalendarDaysIcon,
  DocumentTextIcon, BanknotesIcon, MegaphoneIcon, CogIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/vue/24/outline'

const auth  = useAuthStore()
const route = useRoute()

const menu = [
  { section: 'Principal' },
  { id:'dashboard',   label:'Dashboard',         to:'/dashboard',   icon: Squares2X2Icon },
  { section: 'Gestión' },
  { id:'pacientes',   label:'Pacientes',          to:'/pacientes',   icon: UserGroupIcon,   roles:['Administrador','Administrativo'] },
  { id:'personal',    label:'Personal',           to:'/personal',    icon: UsersIcon,       roles:['Administrador'] },
  { id:'turnos',      label:'Turnos & Horarios',  to:'/turnos',      icon: CalendarDaysIcon,roles:['Administrador','Administrativo'], badge: null },
  { section: 'Finanzas' },
  { id:'facturacion', label:'Facturación',        to:'/facturacion', icon: DocumentTextIcon,roles:['Administrador','Administrativo'] },
  { id:'finanzas',    label:'Ingresos & Egresos', to:'/finanzas',    icon: BanknotesIcon,   roles:['Administrador','Administrativo'] },
  { section: 'Otros' },
  { id:'marketing',   label:'Marketing',          to:'/marketing',   icon: MegaphoneIcon,   roles:['Administrador'] },
  { id:'usuarios',    label:'Usuarios',           to:'/usuarios',    icon: CogIcon,         roles:['Administrador'] },
]

const visibleMenu = computed(() =>
  menu.filter(item => {
    if (item.section) return true
    if (!item.roles)  return true
    return auth.canAccess(item.roles)
  })
)

const isActive = to => route.path === to || route.path.startsWith(to + '/')
</script>
