
<script setup>
defineProps({
  tabs: {
    type: Array,
    required: true
  }
})

const model = defineModel({ default: 'All' })
</script>

<template>
  <div class="nav nav-pills flex-nowrap gap-2 overflow-x-auto kitchen-status-tabs">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      @click="model = tab.value"
      class="nav-link px-3 py-2 text-nowrap"
      :class="model === tab.value
        ? 'active'
        : 'text-secondary bg-body-tertiary'"
    >
      {{ tab.label }}
    </button>
  </div>
</template>

<style scoped>
.kitchen-status-tabs { scrollbar-width: thin; }
.kitchen-status-tabs .nav-link { font-size: .875rem; font-weight: 600; }
</style>
