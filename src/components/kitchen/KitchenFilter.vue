<script setup>
import { SlidersHorizontal } from 'lucide-vue-next'

const model = defineModel({ default: 'All' })
</script>

<template>
  <div class="d-flex align-items-center gap-2">
    <SlidersHorizontal :size="18" class="text-secondary" />

    <select
      v-model="model"
      class="form-select"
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
