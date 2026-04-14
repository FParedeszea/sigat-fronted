<!-- src/components/ui/BaseEmpty.vue -->
<template>
  <div class="flex flex-col items-center justify-center py-16 gap-3 text-center">
    <div class="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-2xl">{{ icon }}</div>
    <p class="text-sm font-medium text-gray-500">{{ message }}</p>
    <slot />
  </div>
</template>
<script setup>
defineProps({ icon: { type: String, default: '📋' }, message: { type: String, default: 'No hay datos disponibles' } })
</script>
