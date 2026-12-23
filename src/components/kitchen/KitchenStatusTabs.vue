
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
  <div class="flex gap-1 overflow-x-auto rounded-xl bg-[#f5f1ed] p-1">
    <button
      v-for="tab in tabs"
      :key="tab.value"
      @click="model = tab.value"
      class="whitespace-nowrap rounded-lg px-4 py-2 text-xs font-bold transition"
      :class="model === tab.value
        ? 'bg-[#c2410c] text-white shadow-sm'
        : 'text-[#786a61] hover:bg-white hover:text-[#231915]'"
    >
      {{ tab.label }}
    </button>
  </div>
</template>
