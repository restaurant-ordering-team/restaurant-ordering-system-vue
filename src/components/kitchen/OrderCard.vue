<script setup>
import { Clock, Hash, Eye } from 'lucide-vue-next'
import OrderStatusBadge from './OrderStatusBadge.vue'
import OrderItem from './OrderItem.vue'
import OrderActionButton from './OrderActionButton.vue'
import { useI18n } from '../../stores/i18n'

defineProps({
  order: {
    type: Object,
    required: true
  }
})

defineEmits(['update', 'view'])
const { t } = useI18n()
</script>

<template>
  <article class="kitchen-order-card flex h-full flex-col rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_8px_30px_rgba(35,25,21,.06)]">
    <div class="flex items-start justify-between gap-3">
      <div>
        <p class="text-[10px] font-bold uppercase tracking-[0.14em] text-[#786a61]">{{ t('kitchen.orderId') }}</p>
        <h3 class="mt-1 text-lg font-bold text-[#c2410c]">{{ order.id }}</h3>
      </div>

      <OrderStatusBadge :status="order.status" />
    </div>

    <div class="mt-4 flex items-center justify-between border-y border-[#eee7df] py-3">
      <div class="flex items-center gap-2 text-sm">
        <Hash :size="16" class="text-[#c2410c]" />
        <span class="font-bold">{{ order.table }}</span>
      </div>

      <div class="flex items-center gap-2 text-xs text-[#786a61]">
        <Clock :size="14" />
        {{ order.time }}
      </div>
    </div>

    <div class="flex-1 py-4">
      <p class="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#786a61]">
        {{ t('kitchen.menuItems') }}
      </p>

      <OrderItem
        v-for="(item, index) in order.items"
        :key="index"
        :item="item"
      />
    </div>

    <div class="mt-auto flex items-center justify-between gap-2 border-t border-[#eee7df] pt-4">
      <button
        @click="$emit('view', order)"
        class="flex items-center gap-1.5 text-xs font-bold text-[#786a61] hover:text-[#c2410c]"
      >
        <Eye :size="16" />
        {{ t('kitchen.details') }}
      </button>

      <OrderActionButton
        :status="order.status"
        @update="$emit('update', order)"
      />
    </div>
  </article>
</template>

<style scoped>
.kitchen-order-card { transition: transform .16s ease, box-shadow .16s ease; }
.kitchen-order-card:hover { transform: translateY(-2px); box-shadow: 0 16px 36px rgba(35,25,21,.10); }
</style>
