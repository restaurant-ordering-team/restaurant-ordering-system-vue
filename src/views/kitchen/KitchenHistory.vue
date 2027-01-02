<script setup>
import { computed, inject, ref } from 'vue'
import { History, RefreshCw, Search } from 'lucide-vue-next'
import OrderStatusBadge from '../../components/kitchen/OrderStatusBadge.vue'
import OrderDetails from '../../components/kitchen/OrderDetails.vue'
import KitchenEmptyState from '../../components/kitchen/KitchenEmptyState.vue'

const orders = inject('kitchenOrders')
const orderLoading = inject('kitchenOrderLoading')
const reloadOrders = inject('reloadKitchenOrders')
const search = ref('')
const selectedOrder = ref(null)

function orderTimestamp(order) {
  const value = order.createdAt ?? order.submittedAt ?? order.orderDate ?? order.date ?? order.created_at
  const timestamp = value ? new Date(value).getTime() : 0
  return Number.isFinite(timestamp) ? timestamp : 0
}

const historyOrders = computed(() => {
  const query = search.value.trim().toLowerCase()
  return orders.value
    .filter((order) => {
      if (order.status !== 'Completed') return false
      const searchable = `${order.id} ${order.table} ${order.customer} ${order.items.map((item) => item.name).join(' ')}`.toLowerCase()
      return !query || searchable.includes(query)
    })
    .sort((a, b) => orderTimestamp(b) - orderTimestamp(a))
})

function itemCount(order) {
  return order.items.reduce((total, item) => total + item.quantity, 0)
}
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff1e8] text-[#c2410c]"><History :size="24" /></span>
        <div>
          <h1 class="m-0 text-2xl font-bold text-[#231915]">Order History</h1>
          <p class="mb-0 mt-1 text-sm text-[#786a61]">Completed kitchen orders, newest first.</p>
        </div>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8dfd6] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#5a483d] shadow-sm"><span class="h-2 w-2 rounded-full bg-emerald-500" />{{ historyOrders.length }} completed</span>
    </header>

    <section class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-5">
      <div class="flex flex-col gap-3 border-t border-[#f0eae5] pt-4 sm:flex-row sm:items-center sm:border-0 sm:pt-0">
        <label class="relative block w-full sm:max-w-md">
          <Search :size="17" class="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9a8679]" />
          <input v-model="search" type="search" placeholder="Search order, table, guest, or item" class="h-11 w-full rounded-xl border border-[#ded5cc] bg-[#faf8f5] pl-10 pr-3 text-sm text-[#231915] outline-none transition focus:border-[#c2410c] focus:bg-white focus:ring-4 focus:ring-[#c2410c]/10" />
        </label>
        <button type="button" class="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#e2d7cc] bg-white px-4 text-sm font-semibold text-[#5a483d] transition hover:bg-[#fff5ee]" :disabled="orderLoading" @click="reloadOrders">
          <RefreshCw :size="15" :class="{ 'animate-spin': orderLoading }" /> Refresh
        </button>
        <p class="mb-0 text-xs font-medium text-[#786a61] sm:ml-auto">{{ historyOrders.length }} matching order{{ historyOrders.length === 1 ? '' : 's' }}</p>
      </div>
    </section>

    <section v-if="historyOrders.length" class="overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white shadow-[0_2px_12px_rgba(35,25,21,.05)]">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[680px] text-left">
          <thead class="border-b border-[#eee7df] bg-[#faf8f5] text-[10px] font-bold uppercase tracking-[.1em] text-[#8a7669]">
            <tr><th class="px-5 py-3.5">Order</th><th class="px-4 py-3.5">Table</th><th class="px-4 py-3.5">Guest</th><th class="px-4 py-3.5">Items</th><th class="px-4 py-3.5">Time</th><th class="px-5 py-3.5 text-right">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-[#f0eae5]">
            <tr v-for="order in historyOrders" :key="order.id" class="cursor-pointer text-sm transition hover:bg-[#fffaf6]" @click="selectedOrder = order">
              <td class="px-5 py-4 font-bold text-[#c2410c]">#{{ order.id }}</td>
              <td class="px-4 py-4 font-semibold text-[#3d3029]">{{ order.table }}</td>
              <td class="px-4 py-4 text-[#5a483d]">{{ order.customer }}</td>
              <td class="px-4 py-4 text-[#5a483d]">{{ itemCount(order) }}</td>
              <td class="px-4 py-4 text-[#786a61]">{{ order.time }}</td>
              <td class="px-5 py-4 text-right"><OrderStatusBadge :status="order.status" /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section v-else class="overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white">
      <KitchenEmptyState :title="search ? 'No completed orders match your search' : 'No completed orders yet'" />
    </section>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
