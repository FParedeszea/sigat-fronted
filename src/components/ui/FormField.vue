<!-- src/components/ui/FormField.vue -->
<template>
  <div class="flex flex-col gap-1.5" :class="{ 'col-span-2': full }">
    <label v-if="label" class="label">{{ label }}</label>

    <textarea
      v-if="type === 'textarea'"
      v-bind="$attrs"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      rows="3"
      class="input resize-none"
    />

    <select
      v-else-if="type === 'select'"
      v-bind="$attrs"
      :value="modelValue"
      @change="$emit('update:modelValue', $event.target.value)"
      class="input"
    >
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="opt in options" :key="opt.value ?? opt" :value="opt.value ?? opt">
        {{ opt.label ?? opt }}
      </option>
    </select>

    <input
      v-else
      v-bind="$attrs"
      :type="type || 'text'"
      :value="modelValue"
      @input="$emit('update:modelValue', $event.target.value)"
      class="input"
    />

    <p v-if="error" class="text-xs text-red-500 mt-0.5">{{ error }}</p>
  </div>
</template>

<script setup>
defineProps({
  label:       String,
  modelValue:  [String, Number],
  type:        { type: String, default: 'text' },
  options:     Array,
  placeholder: String,
  full:        Boolean,
  error:       String,
})
defineEmits(['update:modelValue'])
</script>
