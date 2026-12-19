<script setup>
defineProps({
  item: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <div class="d-flex justify-content-between align-items-start gap-3 py-2 border-bottom border-dashed kitchen-order-line">
    <div>
      <p class="fw-semibold small mb-0">{{ item.name }}</p>
      <p v-if="item.note" class="small text-warning-emphasis mt-1 mb-0">
        Note: {{ item.note }}
      </p>
    </div>

    <span class="fw-bold small text-nowrap">
      x{{ item.quantity }}
    </span>
  </div>
</template>

<style scoped>
.kitchen-order-line:last-child { border-bottom: 0 !important; }
</style>
