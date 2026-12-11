<script setup>
import { ArrowRight, Check } from 'lucide-vue-next'

defineProps({
  status: {
    type: String,
    required: true
  }
})

defineEmits(['update'])
</script>

<template>
  <button
    v-if="status !== 'Ready' && status !== 'Completed'"
    @click="$emit('update')"
    class="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-white text-xs font-semibold transition"
    :class="status === 'Pending'
      ? 'bg-orange-500 hover:bg-orange-600'
      : 'bg-blue-600 hover:bg-blue-700'"
  >
    <ArrowRight :size="15" />

    {{ status === 'Pending' ? 'Start' : 'Finish Order' }}
  </button>

  <span
    v-else
    class="inline-flex items-center gap-2 text-green-600 text-sm font-semibold"
  >
    <Check :size="16" />
    {{ status === 'Ready' ? 'Ready' : 'Completed' }}
  </span>
</template>
