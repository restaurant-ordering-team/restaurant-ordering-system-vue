<script setup>
import { X, Clock, Hash, User } from 'lucide-vue-next'
import OrderStatusBadge from './OrderStatusBadge.vue'
import OrderItem from './OrderItem.vue'

defineProps({
  order: {
    type: Object,
    default: null
  }
})

defineEmits(['close'])
</script>

<template>
  <div
    v-if="order"
    class="kitchen-modal-backdrop position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
    @click.self="$emit('close')"
  >
    <div class="card kitchen-order-modal shadow-lg border-0 overflow-hidden">

      <div class="d-flex justify-content-between align-items-center p-3 p-md-4 border-bottom">
        <div>
          <h2 class="h5 fw-bold mb-1">Order Details</h2>
          <p class="small text-secondary mb-0">{{ order.id }}</p>
        </div>

        <button @click="$emit('close')" class="btn btn-light p-2" aria-label="Close order details">
          <X :size="20" />
        </button>
      </div>

      <div class="card-body p-3 p-md-4 d-grid gap-4">

        <div class="d-flex justify-content-between align-items-center">
          <span class="small text-secondary">Status</span>
          <OrderStatusBadge :status="order.status" />
        </div>

        <div class="row g-3">
          <div class="col-6">
          <div class="bg-body-tertiary p-3 rounded-3 h-100">
            <div class="d-flex align-items-center gap-2 text-secondary small mb-2">
              <Hash :size="15" /> Table Number
            </div>
            <p class="fw-bold mb-0">{{ order.table }}</p>
          </div>
          </div>

          <div class="col-6">
          <div class="bg-body-tertiary p-3 rounded-3 h-100">
            <div class="d-flex align-items-center gap-2 text-secondary small mb-2">
              <Clock :size="15" /> Time
            </div>
            <p class="fw-bold mb-0">{{ order.time }}</p>
          </div>
          </div>
        </div>

        <div>
          <div class="d-flex align-items-center gap-2 mb-3">
            <User :size="17" class="text-slate-500" />
            <span class="font-semibold">{{ order.customer }}</span>
          </div>

          <h3 class="h6 fw-bold mb-2">Menu Items</h3>

          <OrderItem
            v-for="(item, index) in order.items"
            :key="index"
            :item="item"
          />
        </div>

      </div>

      <div class="p-3 p-md-4 border-top">
        <button
          @click="$emit('close')"
          class="btn btn-primary w-100 py-2"
        >
          Close
        </button>
      </div>

    </div>
  </div>
</template>

<style scoped>
.kitchen-modal-backdrop { z-index: 1080; background: rgba(15, 23, 42, .55); }
.kitchen-order-modal { width: min(100%, 34rem); max-height: min(90vh, 52rem); overflow-y: auto; border-radius: 1rem; }
</style>
