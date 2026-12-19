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
    color: 'border-primary',
    iconColor: 'text-primary',
    background: 'bg-primary-subtle'
  },
  {
    title: 'Pending',
    key: 'pending',
    icon: Clock,
    color: 'border-warning',
    iconColor: 'text-warning-emphasis',
    background: 'bg-warning-subtle'
  },
  {
    title: 'Preparing',
    key: 'preparing',
    icon: CookingPot,
    color: 'border-info',
    iconColor: 'text-info-emphasis',
    background: 'bg-info-subtle'
  },
  {
    title: 'Ready',
    key: 'ready',
    icon: CheckCircle,
    color: 'border-success',
    iconColor: 'text-success',
    background: 'bg-success-subtle'
  }
]
</script>

<template>
  <div class="row row-cols-2 row-cols-xl-4 g-3">
    <div
      v-for="stat in stats"
      :key="stat.key"
      class="col"
    >
      <div class="card h-100 border-start border-4 shadow-sm" :class="stat.color">
      <div class="card-body p-3 p-md-4">
      <p class="small text-secondary mb-0">{{ stat.title }}</p>

      <div class="d-flex justify-content-between align-items-center mt-3">
        <h2 class="display-6 fw-bold mb-0">
          {{ counts[stat.key] }}
        </h2>

        <div class="p-3 rounded-3" :class="stat.background">
          <component
            :is="stat.icon"
            :size="25"
            :class="stat.iconColor"
          />
        </div>
      </div>
      </div>
      </div>
    </div>
  </div>
</template>
