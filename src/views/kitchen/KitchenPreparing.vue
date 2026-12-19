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
  <div class="d-grid gap-4">
    <header class="d-flex align-items-center gap-3">
      <span class="kitchen-page-icon text-primary bg-primary-subtle"><CookingPot :size="24" /></span>
      <div><h1 class="h2 fw-bold mb-1">Preparing Orders</h1><p class="small text-secondary mb-0">Orders currently being prepared by the kitchen.</p></div>
    </header>

    <section class="card border-0 shadow-sm"><div class="card-body p-3 p-md-4 d-grid gap-3">
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
        <div><span class="small text-secondary">In progress</span><div class="h3 fw-bold mb-0">{{ preparingOrders.length }}</div></div>
        <div class="d-flex flex-column flex-sm-row gap-3"><KitchenSearch v-model="search" /><KitchenFilter v-model="selectedTable" /></div>
      </div>
    </div></section>

    <div v-if="preparingOrders.length" class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3">
      <OrderCard v-for="order in preparingOrders" :key="order.id" :order="order" class="col" @update="markReady" @view="selectedOrder = $event" />
    </div>
    <div v-else class="card border-0 shadow-sm"><KitchenEmptyState title="No orders are being prepared" /></div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>

<style scoped>
.kitchen-page-icon { width: 3rem; height: 3rem; display: grid; place-items: center; border-radius: .8rem; }
</style>
