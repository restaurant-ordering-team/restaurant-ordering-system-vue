<script setup>
import {
  ClipboardList,
  Clock,
  CookingPot,
  CheckCircle
} from 'lucide-vue-next'

defineProps({
  counts: {
    type: Object,
    required: true
  }
})

const stats = [
  {
    title: 'Total Orders',
    key: 'all',
    icon: ClipboardList,
    color: 'border-blue-500',
    iconColor: 'text-blue-600',
    background: 'bg-blue-50'
  },
  {
    title: 'Pending',
    key: 'pending',
    icon: Clock,
    color: 'border-orange-500',
    iconColor: 'text-orange-600',
    background: 'bg-orange-50'
  },
  {
    title: 'Preparing',
    key: 'preparing',
    icon: CookingPot,
    color: 'border-indigo-500',
    iconColor: 'text-indigo-600',
    background: 'bg-indigo-50'
  },
  {
    title: 'Ready',
    key: 'ready',
    icon: CheckCircle,
    color: 'border-green-500',
    iconColor: 'text-green-600',
    background: 'bg-green-50'
  }
]
</script>

<template>
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-4">
    <div
      v-for="stat in stats"
      :key="stat.key"
      class="bg-white rounded-xl shadow-sm p-5 border-l-4"
      :class="stat.color"
    >
      <p class="text-sm text-slate-500">{{ stat.title }}</p>

      <div class="flex justify-between items-center mt-3">
        <h2 class="text-3xl font-bold">
          {{ counts[stat.key] }}
        </h2>

        <div class="p-3 rounded-xl" :class="stat.background">
          <component
            :is="stat.icon"
            :size="25"
            :class="stat.iconColor"
          />
        </div>
      </div>
    </div>
  </div>
</template>
