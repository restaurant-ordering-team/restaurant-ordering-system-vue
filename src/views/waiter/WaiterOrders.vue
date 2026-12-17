<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import WaiterOrderCard from "../../components/waiter/WaiterOrderCard.vue";

const router = useRouter();
const orders = ref([]);
const filter = ref("All");

function loadOrders() {
  orders.value = JSON.parse(localStorage.getItem("waiter_orders") || "[]");
}

onMounted(loadOrders);

const filteredOrders = computed(() =>
  filter.value === "All"
    ? orders.value
    : filter.value === "Unpaid"
      ? orders.value.filter((o) => o.paymentStatus !== "Paid")
      : orders.value.filter((o) => o.status === filter.value),
);

function viewOrder(order) {
  router.push(`/waiter/orders/${order.id}`);
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Orders Management</h1>
      <p class="text-sm text-gray-500">Manage all restaurant orders.</p>
    </div>

    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="status in [
          'All',
          'Pending',
          'Preparing',
          'Ready',
          'Served',
          'Paid',
          'Unpaid',
        ]"
        :key="status"
        @click="filter = status"
        :class="[
          'rounded-xl px-4 py-2 text-sm font-semibold',
          filter === status
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-600',
        ]"
      >
        {{ status }}
      </button>
    </div>

    <div
      v-if="!filteredOrders.length"
      class="rounded-2xl bg-white py-16 text-center text-gray-400"
    >
      No orders found.
    </div>

    <div v-else class="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      <WaiterOrderCard
        v-for="order in filteredOrders"
        :key="order.id"
        :order="order"
        @view="viewOrder"
      />
    </div>
  </div>
</template>
