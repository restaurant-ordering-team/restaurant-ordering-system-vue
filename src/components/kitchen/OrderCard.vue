<script setup>
import { Clock, Hash, Eye } from 'lucide-vue-next'
import OrderStatusBadge from './OrderStatusBadge.vue'
import OrderItem from './OrderItem.vue'
import OrderActionButton from './OrderActionButton.vue'

defineProps({
  order: {
    type: Object,
    required: true
  }
})

defineEmits(['update', 'view'])
</script>

<template>
  <article class="card h-100 border-0 shadow-sm kitchen-order-card">
    <div class="card-body p-3 p-md-4">

    <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
      <div>
        <p class="small text-secondary mb-1">Order ID</p>
        <h3 class="h5 fw-bold text-primary mb-0">{{ order.id }}</h3>
      </div>

      <OrderStatusBadge :status="order.status" />
    </div>

    <div class="d-flex justify-content-between align-items-center gap-2 py-3 border-top border-bottom">
      <div class="d-flex align-items-center gap-2 small">
        <Hash :size="17" class="text-slate-400" />
        <span class="fw-bold">{{ order.table }}</span>
      </div>

      <div class="d-flex align-items-center gap-2 small text-secondary">
        <Clock :size="15" />
        {{ order.time }}
      </div>
    </div>

    <div class="py-3">
      <p class="small fw-bold text-secondary mb-2">
        Menu Items
      </p>

      <OrderItem
        v-for="(item, index) in order.items"
        :key="index"
        :item="item"
      />
    </div>

    <div class="d-flex justify-content-between align-items-center gap-2 pt-3 border-top mt-auto">
      <button
        @click="$emit('view', order)"
        class="btn btn-link btn-sm text-decoration-none p-0 d-flex align-items-center gap-1 fw-semibold"
      >
        <Eye :size="16" />
        Details
      </button>

      <OrderActionButton
        :status="order.status"
        @update="$emit('update', order)"
      />
    </div>
    </div>
  </article>
</template>

<style scoped>
.kitchen-order-card { border-radius: .9rem; transition: transform .16s ease, box-shadow .16s ease; }
.kitchen-order-card:hover { transform: translateY(-2px); box-shadow: 0 .65rem 1.4rem rgba(21, 43, 73, .1) !important; }
</style>
