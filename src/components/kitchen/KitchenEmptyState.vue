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
  <div class="w-full py-16 flex flex-col items-center justify-center text-center">
    <div class="bg-slate-100 rounded-full p-5 mb-4">
      <ClipboardList :size="35" class="text-slate-400" />
    </div>

    <h3 class="font-bold text-slate-700">{{ title }}</h3>
    <p class="text-sm text-slate-400 mt-1">
      Please check back again later
    </p>
  </div>
</template>
