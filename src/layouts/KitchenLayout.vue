<script setup>
import { ref, provide, computed } from "vue";
import KitchenSidebar from "../components/kitchen/KitchenSidebar.vue";
import KitchenHeader from "../components/kitchen/KitchenHeader.vue";

const orders = ref([
  {
    id: "ORD-001",
    table: "T01",
    customer: "Customer 01",
    items: [
      { name: "Pizza", quantity: 2, note: "No onions" },
      { name: "Coca-Cola", quantity: 2, note: "" },
    ],
    status: "Pending",
    time: "10:30 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-002",
    table: "T02",
    customer: "Customer 02",
    items: [{ name: "Burger", quantity: 1, note: "Extra cheese" }],
    status: "Preparing",
    time: "10:35 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-003",
    table: "T03",
    customer: "Customer 03",
    items: [
      { name: "Pasta", quantity: 2, note: "" },
      { name: "Orange Juice", quantity: 1, note: "" },
    ],
    status: "Ready",
    time: "10:40 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-004",
    table: "T04",
    customer: "Customer 04",
    items: [{ name: "Grilled Meat", quantity: 2, note: "Less spicy" }],
    status: "Pending",
    time: "10:45 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-005",
    table: "T05",
    customer: "Customer 05",
    items: [{ name: "Salad", quantity: 1, note: "" }],
    status: "Preparing",
    time: "10:50 AM",
    date: "2026-12-11",
  },
  {
    id: "ORD-006",
    table: "T06",
    customer: "Customer 06",
    items: [{ name: "Fried Chicken", quantity: 3, note: "" }],
    status: "Pending",
    time: "10:55 AM",
    date: "2026-12-11",
  },
]);

const counts = computed(() => ({
  all: orders.value.length,
  pending: orders.value.filter((o) => o.status === "Pending").length,
  preparing: orders.value.filter((o) => o.status === "Preparing").length,
  ready: orders.value.filter((o) => o.status === "Ready").length,
  history: orders.value.filter((o) => o.status === "Completed").length,
}));

function updateOrderStatus(id, status) {
  const order = orders.value.find((item) => item.id === id);

  if (order) {
    order.status = status;
  }
}

function completeOrder(id) {
  updateOrderStatus(id, "Completed");
}

function getOrderById(id) {
  return orders.value.find((order) => order.id === id);
}

provide("kitchenOrders", orders);
provide("kitchenCounts", counts);
provide("updateOrderStatus", updateOrderStatus);
provide("completeOrder", completeOrder);
provide("getOrderById", getOrderById);
</script>

<template>
  <div class="min-vh-100 bg-body-tertiary">
    <KitchenSidebar />

    <div class="kitchen-main min-vh-100">
      <KitchenHeader />

      <main class="container-fluid kitchen-content px-3 px-md-4 py-4 py-md-5">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
.kitchen-main { min-height: 100vh; }
.kitchen-content { max-width: 1680px; margin-inline: auto; }
@media (min-width: 768px) { .kitchen-main { margin-left: 16rem; } }
</style>
