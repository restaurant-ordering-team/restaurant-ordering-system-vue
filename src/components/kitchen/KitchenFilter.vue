<script setup>
import { SlidersHorizontal } from 'lucide-vue-next'
import { useI18n } from '../../stores/i18n'

const model = defineModel({ default: 'All' })
const { t } = useI18n()
</script>

<template>
  <div class="flex items-center gap-2">
    <SlidersHorizontal :size="18" class="text-[#786a61]" />

    <select
      v-model="model"
      class="h-11 rounded-xl border border-[#ded5cc] bg-white px-3 text-sm text-[#231915] outline-none focus:border-[#c2410c] focus:ring-4 focus:ring-[#c2410c]/10"
    >
      <option value="All">All {{ t('kitchen.table') }}s</option>
      <option value="T01">{{ t('kitchen.table') }} T01</option>
      <option value="T02">{{ t('kitchen.table') }} T02</option>
      <option value="T03">{{ t('kitchen.table') }} T03</option>
      <option value="T04">{{ t('kitchen.table') }} T04</option>
      <option value="T05">{{ t('kitchen.table') }} T05</option>
      <option value="T06">{{ t('kitchen.table') }} T06</option>
    </select>
  </div>
</template>
