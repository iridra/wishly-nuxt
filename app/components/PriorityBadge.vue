<template>
  <span :class="classes" class="px-2 py-1 rounded text-xs font-medium inline-flex items-center space-x-1">
    <TrendingUp v-if="priority === 'high'" class="w-3 h-3" />
    <Minus v-else-if="priority === 'low'" class="w-3 h-3" />
    <span>{{ label }}</span>
  </span>
</template>
<script setup>
import { TrendingUp, Minus } from 'lucide-vue-next'
const props = defineProps({ priority: { type: String, required: true } })
const label = props.priority === 'high' ? 'Высокий приоритет' : 'Низкий приоритет'
const classes = props.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
</script>