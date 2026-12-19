<script setup>
import { ClipboardList } from 'lucide-vue-next'

defineProps({
  title: {
    type: String,
    default: 'No orders found'
  }
})
</script>

<template>
  <div class="w-100 py-5 py-md-7 d-flex flex-column align-items-center justify-content-center text-center kitchen-empty-state">
    <div class="bg-body-tertiary rounded-circle p-4 mb-3">
      <ClipboardList :size="35" class="text-secondary" />
    </div>

    <h3 class="h5 fw-bold text-body-secondary">{{ title }}</h3>
    <p class="small text-secondary mt-1 mb-0">
      Please check back again later
    </p>
  </div>
</template>

<style scoped>
.kitchen-empty-state { min-height: 15rem; }
</style>
