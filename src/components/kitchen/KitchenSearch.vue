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
      class="w-full pl-10 pr-10 py-3 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-gray-400"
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
