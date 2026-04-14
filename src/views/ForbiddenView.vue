<template>
  <div class="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
    <div class="w-16 h-16 rounded-2xl bg-red-50 flex items-center justify-center">
      <LockClosedIcon class="w-8 h-8 text-red-400" />
    </div>
    <h2 class="text-xl font-bold text-gray-900">Acceso Restringido</h2>
    <p class="text-sm text-gray-400 max-w-xs">No tienes los permisos necesarios para ver esta sección.</p>
    <RouterLink to="/dashboard" class="btn-primary mt-2">Volver al Dashboard</RouterLink>
  </div>
</template>
<script setup>
import { RouterLink } from 'vue-router'
import { LockClosedIcon } from '@heroicons/vue/24/outline'
</script>
