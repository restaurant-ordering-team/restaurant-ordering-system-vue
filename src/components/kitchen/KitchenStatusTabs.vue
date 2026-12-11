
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
  <div class="flex gap-2 overflow-x-auto pb-1">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      @click="model = tab.value"
      class="px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition"
      :class="model === tab.value
        ? 'bg-blue-700 text-white'
        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
    >
      {{ tab.label }}
    </button>
  </div>
</template>
