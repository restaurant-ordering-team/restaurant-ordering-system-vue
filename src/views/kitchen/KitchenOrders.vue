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
  <div class="d-grid gap-4">
    <div class="d-flex align-items-center gap-3">
      <div class="bg-primary-subtle text-primary p-3 rounded-3">
        <ClipboardList :size="25" />
      </div>

      <div>
        <h1 class="h2 fw-bold mb-1">All Orders</h1>
        <p class="small text-secondary mb-0">Manage food orders in the kitchen</p>
      </div>
    </div>

    <div class="card border-0 shadow-sm"><div class="card-body p-3 p-md-4 d-grid gap-3">
      <KitchenStatusTabs v-model="activeTab" :tabs="tabs" />

      <div class="d-flex flex-column flex-md-row gap-3 align-items-md-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
      </div>

      <p class="small text-secondary mb-0">
        Found {{ filteredOrders.length }} orders
      </p>
    </div></div>

    <div
      v-if="filteredOrders.length"
      class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3"
    >
      <OrderCard
        v-for="order in filteredOrders"
        :key="order.id"
        :order="order"
        class="col"
        @update="handleUpdate"
        @view="selectedOrder = $event"
      />
    </div>

    <div v-else class="card border-0 shadow-sm">
      <KitchenEmptyState />
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
