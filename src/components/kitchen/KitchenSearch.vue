<script setup>
import { Search, X } from 'lucide-vue-next'
import { useI18n } from '../../stores/i18n'

const { t } = useI18n()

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
      :placeholder="t('kitchen.search')"
      class="h-11 w-full rounded-xl border border-[#ded5cc] bg-[#faf8f5] pl-11 pr-11 text-sm text-[#231915] outline-none transition focus:border-[#c2410c] focus:bg-white focus:ring-4 focus:ring-[#c2410c]/10"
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
</style>
