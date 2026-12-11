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
    class="fixed inset-0 z-[80] bg-black/40 flex items-center justify-center p-4"
    @click.self="$emit('close')"
  >
    <div class="bg-white w-full max-w-lg rounded-2xl shadow-xl overflow-hidden">

      <div class="flex justify-between items-center p-5 border-b">
        <div>
          <h2 class="font-bold text-lg">Order Details</h2>
          <p class="text-sm text-slate-500">{{ order.id }}</p>
        </div>

        <button @click="$emit('close')" class="p-2 hover:bg-slate-100 rounded-lg">
          <X :size="20" />
        </button>
      </div>

      <div class="p-5 space-y-5">

        <div class="flex justify-between">
          <span class="text-sm text-slate-500">Status</span>
          <OrderStatusBadge :status="order.status" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="bg-slate-50 p-3 rounded-lg">
            <div class="flex items-center gap-2 text-slate-500 text-xs mb-2">
              <Hash :size="15" /> Table Number
            </div>
            <p class="font-bold">{{ order.table }}</p>
          </div>

          <div class="bg-slate-50 p-3 rounded-lg">
            <div class="flex items-center gap-2 text-slate-500 text-xs mb-2">
              <Clock :size="15" /> Time
            </div>
            <p class="font-bold">{{ order.time }}</p>
          </div>
        </div>

        <div>
          <div class="flex items-center gap-2 mb-3">
            <User :size="17" class="text-slate-500" />
            <span class="font-semibold">{{ order.customer }}</span>
          </div>

          <h3 class="font-bold mb-2">Menu Items</h3>

          <OrderItem
            v-for="(item, index) in order.items"
            :key="index"
            :item="item"
          />
        </div>

      </div>

      <div class="p-5 border-t">
        <button
          @click="$emit('close')"
          class="w-full py-3 rounded-lg bg-blue-700 text-white font-semibold"
        >
          Close
        </button>
      </div>

    </div>
  </div>
</template>
