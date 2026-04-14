<!-- src/components/ui/StatCard.vue -->
<template>
  <div class="card flex flex-col gap-3 hover:shadow-md transition-shadow cursor-default">
    <div class="flex items-start justify-between">
      <p class="text-xs font-semibold uppercase tracking-wide text-gray-400">{{ label }}</p>
      <div class="w-8 h-8 rounded-lg flex items-center justify-center text-base" :class="iconBg">
        <component :is="icon" class="w-4 h-4" :class="iconColor" v-if="icon" />
        <span v-else>{{ emoji }}</span>
      </div>
    </div>
    <div>
      <p class="text-2xl font-extrabold text-gray-900 tracking-tight">{{ value }}</p>
      <p v-if="sub" class="text-xs text-gray-400 mt-0.5">{{ sub }}</p>
    </div>
    <div v-if="trend" class="flex items-center gap-1 text-xs font-medium" :class="trend > 0 ? 'text-emerald-600' : 'text-red-500'">
      <span>{{ trend > 0 ? '↑' : '↓' }} {{ Math.abs(trend) }}%</span>
      <span class="text-gray-400 font-normal">vs mes anterior</span>
    </div>
  </div>
</template>

<script setup>
defineProps({
  label:     String,
  value:     [String, Number],
  sub:       String,
  icon:      [Object, Function],
  emoji:     String,
  iconBg:    { type: String, default: 'bg-gray-50' },
  iconColor: { type: String, default: 'text-gray-500' },
  trend:     Number,
})
</script>
