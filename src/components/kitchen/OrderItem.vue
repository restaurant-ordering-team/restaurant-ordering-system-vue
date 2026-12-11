<script setup>
defineProps({
  item: {
    type: Object,
    required: true
  }
})
</script>

<template>
  <div class="flex justify-between items-start py-2 border-b border-dashed border-slate-200 last:border-0">
    <div>
      <p class="font-semibold text-sm">{{ item.name }}</p>
      <p v-if="item.note" class="text-xs text-orange-600 mt-1">
        Note: {{ item.note }}
      </p>
    </div>

    <span class="font-bold text-sm">
      x{{ item.quantity }}
    </span>
  </div>
</template>
