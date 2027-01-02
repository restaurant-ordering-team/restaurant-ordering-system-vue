<script setup>
import { computed, inject, ref } from 'vue'
import { CookingPot } from 'lucide-vue-next'
import KitchenSearch from '../../components/kitchen/KitchenSearch.vue'
import KitchenFilter from '../../components/kitchen/KitchenFilter.vue'
import OrderCard from '../../components/kitchen/OrderCard.vue'
import OrderDetails from '../../components/kitchen/OrderDetails.vue'
import KitchenEmptyState from '../../components/kitchen/KitchenEmptyState.vue'

const orders = inject('kitchenOrders')
const updateOrderStatus = inject('updateOrderStatus')
const search = ref('')
const selectedTable = ref('All')
const selectedOrder = ref(null)
const preparingOrders = computed(() => orders.value.filter((order) => {
  const query = search.value.trim().toLowerCase()
  return order.status === 'Preparing'
    && (selectedTable.value === 'All' || order.table === selectedTable.value)
    && (!query || `${order.id} ${order.table} ${order.customer} ${order.items.map((item) => item.name).join(' ')}`.toLowerCase().includes(query))
}))
function markReady(order) { updateOrderStatus(order.id, 'Ready') }
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff1e8] text-[#c2410c]"><CookingPot :size="24" /></span>
        <div><h1 class="m-0 text-2xl font-bold text-[#231915]">Preparing Orders</h1><p class="mb-0 mt-1 text-sm text-[#786a61]">Orders currently being prepared by the kitchen.</p></div>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8dfd6] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#5a483d] shadow-sm"><span class="h-2 w-2 rounded-full bg-[#c2410c]" />{{ preparingOrders.length }} in progress</span>
    </header>

    <section class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-5">
      <div class="mb-4 text-xs font-bold uppercase tracking-[.08em] text-[#8a7669]">Filter active tickets</div>
      <div class="flex flex-col gap-3 border-t border-[#f0eae5] pt-4 md:flex-row md:items-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
        <p class="mb-0 text-xs font-medium text-[#786a61] md:ml-auto">{{ preparingOrders.length }} matching order{{ preparingOrders.length === 1 ? '' : 's' }}</p>
      </div>
    </section>

    <section v-if="preparingOrders.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <OrderCard v-for="order in preparingOrders" :key="order.id" :order="order" @update="markReady" @view="selectedOrder = $event" />
    </section>
    <section v-else class="overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white"><KitchenEmptyState title="No orders are being prepared" /></section>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
