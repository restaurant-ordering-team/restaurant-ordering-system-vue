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
  <div class="space-y-5">
    <div class="flex items-center gap-3">
      <div class="bg-slate-200 p-3 rounded-xl">
        <History :size="25" />
      </div>

      <div>
        <h1 class="text-2xl font-bold">Order History</h1>
        <p class="text-sm text-slate-500">List of completed orders</p>
      </div>
    </div>

    <div class="bg-white p-4 rounded-xl shadow-sm">
      <div class="relative max-w-sm">
        <Search
          :size="18"
          class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          v-model="search"
          placeholder="Search Order ID or Table..."
          class="w-full border rounded-lg py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm overflow-x-auto">
      <table class="w-full text-left whitespace-nowrap">
        <thead class="bg-slate-50 text-slate-600 text-sm">
          <tr>
            <th class="px-5 py-4">Order ID</th>
            <th class="px-5 py-4">Table</th>
            <th class="px-5 py-4">Items Count</th>
            <th class="px-5 py-4">Time</th>
            <th class="px-5 py-4">Status</th>
          </tr>
        </thead>

        <tbody class="divide-y">
          <tr v-for="order in historyOrders" :key="order.id">
            <td class="px-5 py-4 font-semibold">{{ order.id }}</td>
            <td class="px-5 py-4">{{ order.table }}</td>
            <td class="px-5 py-4">
              {{ order.items.reduce((sum, item) => sum + item.quantity, 0) }}
            </td>
            <td class="px-5 py-4">{{ order.time }}</td>
            <td class="px-5 py-4">
              <OrderStatusBadge :status="order.status" />
            </td>
          </tr>
        </tbody>
      </table>

      <KitchenEmptyState
        v-if="historyOrders.length === 0"
        title="No order history yet"
      />
    </div>
  </div>
</template>
