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
    class="btn btn-sm d-inline-flex align-items-center justify-content-center gap-2"
    :class="status === 'Pending'
      ? 'btn-warning'
      : 'btn-primary'"
  >
    <ArrowRight :size="15" />

    {{ status === 'Pending' ? 'Start' : 'Finish Order' }}
  </button>

  <span
    v-else
    class="d-inline-flex align-items-center gap-2 text-success small fw-semibold"
  >
    <Check :size="16" />
    {{ status === 'Ready' ? 'Ready' : 'Completed' }}
  </span>
</template>
