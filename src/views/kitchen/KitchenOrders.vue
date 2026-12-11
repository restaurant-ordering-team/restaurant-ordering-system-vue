<script setup>
import { ref, inject, computed } from "vue";
import { ClipboardList } from "lucide-vue-next";

import KitchenSearch from "../../components/kitchen/KitchenSearch.vue";
import KitchenStatusTabs from "../../components/kitchen/KitchenStatusTabs.vue";
import KitchenFilter from "../../components/kitchen/KitchenFilter.vue";
import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const updateOrderStatus = inject("updateOrderStatus");

const search = ref("");
const activeTab = ref("All");
const selectedTable = ref("All");
const selectedOrder = ref(null);

const tabs = [
  { label: "All", value: "All" },
  { label: "Pending", value: "Pending" },
  { label: "Preparing", value: "Preparing" },
  { label: "Ready", value: "Ready" },
];

const filteredOrders = computed(() => {
  return orders.value.filter((order) => {
    const matchesStatus =
      activeTab.value === "All" || order.status === activeTab.value;

    const matchesTable =
      selectedTable.value === "All" || order.table === selectedTable.value;

    const matchesSearch =
      order.id.toLowerCase().includes(search.value.toLowerCase()) ||
      order.table.toLowerCase().includes(search.value.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search.value.toLowerCase()),
      );

    return matchesStatus && matchesTable && matchesSearch;
  });
});

function handleUpdate(order) {
  updateOrderStatus(
    order.id,
    order.status === "Pending" ? "Preparing" : "Ready",
  );
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-3">
      <div class="bg-blue-100 text-blue-700 p-3 rounded-xl">
        <ClipboardList :size="25" />
      </div>

      <div>
        <h1 class="text-2xl font-bold">All Orders</h1>
        <p class="text-sm text-slate-500">Manage food orders in the kitchen</p>
      </div>
    </div>

    <div class="bg-white rounded-xl p-4 shadow-sm space-y-4">
      <KitchenStatusTabs v-model="activeTab" :tabs="tabs" />

      <div class="flex flex-col md:flex-row gap-3 md:items-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
      </div>

      <p class="text-xs text-slate-500">
        Found {{ filteredOrders.length }} orders
      </p>
    </div>

    <div
      v-if="filteredOrders.length"
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
    >
      <OrderCard
        v-for="order in filteredOrders"
        :key="order.id"
        :order="order"
        @update="handleUpdate"
        @view="selectedOrder = $event"
      />
    </div>

    <div v-else class="bg-white rounded-xl">
      <KitchenEmptyState />
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
