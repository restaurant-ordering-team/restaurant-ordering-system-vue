<script setup>
import { SlidersHorizontal } from 'lucide-vue-next'

const model = defineModel({ default: 'All' })
</script>

<template>
  <div class="flex items-center gap-2">
    <SlidersHorizontal :size="18" class="text-slate-500" />

    <select
      v-model="model"
      class="border rounded-lg px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-blue-500"
    >
      <option value="All">All Tables</option>
      <option value="T01">Table T01</option>
      <option value="T02">Table T02</option>
      <option value="T03">Table T03</option>
      <option value="T04">Table T04</option>
      <option value="T05">Table T05</option>
      <option value="T06">Table T06</option>
    </select>
  </div>
</template>
