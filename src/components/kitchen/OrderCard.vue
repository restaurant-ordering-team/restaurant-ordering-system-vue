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
  <div class="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition p-5">

    <div class="flex justify-between items-center mb-4">
      <div>
        <p class="text-xs text-slate-400">Order ID</p>
        <h3 class="font-bold text-blue-700">{{ order.id }}</h3>
      </div>

      <OrderStatusBadge :status="order.status" />
    </div>

    <div class="flex justify-between items-center py-3 border-y border-slate-100">
      <div class="flex items-center gap-2 text-sm">
        <Hash :size="17" class="text-slate-400" />
        <span class="font-bold">{{ order.table }}</span>
      </div>

      <div class="flex items-center gap-2 text-xs text-slate-500">
        <Clock :size="15" />
        {{ order.time }}
      </div>
    </div>

    <div class="py-3">
      <p class="text-xs font-bold text-slate-500 mb-2">
        Menu Items
      </p>

      <OrderItem
        v-for="(item, index) in order.items"
        :key="index"
        :item="item"
      />
    </div>

    <div class="flex justify-between items-center gap-2 pt-3 border-t border-slate-100">
      <button
        @click="$emit('view', order)"
        class="flex items-center gap-1 text-sm text-blue-600 font-semibold"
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
</template>
