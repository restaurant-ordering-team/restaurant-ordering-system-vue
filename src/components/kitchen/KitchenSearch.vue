<script setup>
import { Search, X } from 'lucide-vue-next'

const model = defineModel({
  type: String,
  default: ''
})

function clearSearch() {
  model.value = ''
}
</script>

<template>
  <div class="relative w-full md:w-80">

    <!-- Search Icon -->
    <Search
      :size="20"
      class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
    />

    <!-- Search Input -->
    <input
      v-model="model"
      type="text"
      placeholder="Search Order ID or dish name..."
      class="form-control kitchen-search-input"
    />

    <!-- Clear Button -->
    <button
      v-if="model"
      type="button"
      @click="clearSearch"
      class="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition"
      aria-label="Clear search"
    >
      <X :size="18" />
    </button>

  </div>
</template>

<style scoped>
.kitchen-search-input { min-height: 44px; padding-left: 2.6rem; padding-right: 2.6rem; }
</style>
