<script setup>
import { inject, computed, ref } from "vue";
import { History, Search } from "lucide-vue-next";
import OrderStatusBadge from "../../components/kitchen/OrderStatusBadge.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const search = ref("");

const historyOrders = computed(() =>
  orders.value.filter(
    (order) =>
      order.status === "Completed" &&
      (order.id.toLowerCase().includes(search.value.toLowerCase()) ||
        order.table.toLowerCase().includes(search.value.toLowerCase())),
  ),
);
</script>

<template>
  <div class="d-grid gap-4">
    <div class="d-flex align-items-center gap-3">
      <div class="bg-secondary-subtle text-secondary p-3 rounded-3">
        <History :size="25" />
      </div>

      <div>
        <h1 class="h2 fw-bold mb-1">Order History</h1>
        <p class="small text-secondary mb-0">List of completed orders</p>
      </div>
    </div>

    <div class="card border-0 shadow-sm"><div class="card-body p-3 p-md-4">
      <div class="position-relative kitchen-history-search">
        <Search
          :size="18"
          class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          v-model="search"
          placeholder="Search Order ID or Table..."
          class="form-control kitchen-history-input"
        />
      </div>
    </div></div>

    <div class="card border-0 shadow-sm overflow-hidden">
      <div class="table-responsive">
      <table class="table table-hover align-middle mb-0 text-nowrap">
        <thead class="table-light small">
          <tr>
            <th class="px-3 px-md-4 py-3">Order ID</th>
            <th class="px-3 px-md-4 py-3">Table</th>
            <th class="px-3 px-md-4 py-3">Items Count</th>
            <th class="px-3 px-md-4 py-3">Time</th>
            <th class="px-3 px-md-4 py-3">Status</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="order in historyOrders" :key="order.id">
            <td class="px-3 px-md-4 fw-semibold">{{ order.id }}</td>
            <td class="px-3 px-md-4">{{ order.table }}</td>
            <td class="px-3 px-md-4">
              {{ order.items.reduce((sum, item) => sum + item.quantity, 0) }}
            </td>
            <td class="px-3 px-md-4">{{ order.time }}</td>
            <td class="px-3 px-md-4">
              <OrderStatusBadge :status="order.status" />
            </td>
          </tr>
        </tbody>
      </table>
      </div>

      <KitchenEmptyState
        v-if="historyOrders.length === 0"
        title="No order history yet"
      />
    </div>
  </div>
</template>

<style scoped>
.kitchen-history-search { max-width: 24rem; }
.kitchen-history-input { padding-left: 2.5rem; }
</style>
