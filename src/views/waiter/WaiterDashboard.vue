<script setup>
import { ref, computed, onMounted } from "vue";
import { RouterLink } from "vue-router";
import {
  ClipboardList,
  Armchair,
  Clock,
  DollarSign,
  Utensils,
} from "lucide-vue-next";

const orders = ref([]);
const tables = ref([]);

function loadData() {
  orders.value = JSON.parse(localStorage.getItem("waiter_orders") || "[]");

  tables.value = JSON.parse(
    localStorage.getItem("waiter_tables") || "null",
  ) || [
    { id: 1, name: "Table 01", capacity: 4, status: "Available" },
    { id: 2, name: "Table 02", capacity: 2, status: "Available" },
    { id: 3, name: "Table 03", capacity: 6, status: "Available" },
    { id: 4, name: "Table 04", capacity: 4, status: "Available" },
    { id: 5, name: "Table 05", capacity: 4, status: "Available" },
    { id: 6, name: "Table 06", capacity: 8, status: "Available" },
  ];

  localStorage.setItem("waiter_tables", JSON.stringify(tables.value));
}

onMounted(loadData);

const availableTables = computed(
  () => tables.value.filter((t) => t.status === "Available").length,
);

const pendingOrders = computed(
  () => orders.value.filter((o) => o.status === "Pending").length,
);

const todaySales = computed(() =>
  orders.value
    .filter((o) => o.paymentStatus === "Paid")
    .reduce((sum, o) => sum + o.total, 0),
);

const stats = computed(() => [
  {
    label: "Total Orders",
    value: orders.value.length,
    icon: ClipboardList,
    color: "bg-blue-100 text-blue-600",
  },
  {
    label: "Available Tables",
    value: availableTables.value,
    icon: Armchair,
    color: "bg-green-100 text-green-600",
  },
  {
    label: "Pending Orders",
    value: pendingOrders.value,
    icon: Clock,
    color: "bg-orange-100 text-orange-600",
  },
  {
    label: "Today Sales",
    value: "$" + todaySales.value.toFixed(2),
    icon: DollarSign,
    color: "bg-purple-100 text-purple-600",
  },
]);
</script>

<template>
  <div>
    <div class="mb-8">
      <h1 class="text-2xl font-bold">Dashboard</h1>
      <p class="mt-1 text-sm text-gray-500">Welcome back, John!</p>
    </div>

    <div class="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-500">{{ stat.label }}</p>
            <h2 class="mt-2 text-2xl font-bold">{{ stat.value }}</h2>
          </div>

          <div :class="['rounded-xl p-3', stat.color]">
            <component :is="stat.icon" :size="24" />
          </div>
        </div>
      </div>
    </div>

    <div class="mt-8 grid gap-6 xl:grid-cols-2">
      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="mb-5 flex justify-between">
          <h2 class="font-bold">Recent Orders</h2>
          <RouterLink to="/waiter/orders" class="text-sm text-blue-600">
            View All
          </RouterLink>
        </div>

        <div v-if="!orders.length" class="py-10 text-center text-gray-400">
          No orders yet.
        </div>

        <div
          v-for="order in orders.slice(0, 5)"
          :key="order.id"
          class="flex items-center justify-between border-b py-4 last:border-0"
        >
          <div>
            <p class="font-semibold">{{ order.id }}</p>
            <p class="text-xs text-gray-500">
              {{ order.table }} · {{ order.customer }}
            </p>
          </div>

          <div class="text-right">
            <p class="font-bold">${{ order.total.toFixed(2) }}</p>
            <p class="text-xs text-gray-500">{{ order.status }}</p>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-white p-5 shadow-sm">
        <div class="mb-5 flex justify-between">
          <h2 class="font-bold">Table Overview</h2>
          <RouterLink to="/waiter/tables" class="text-sm text-blue-600">
            View All
          </RouterLink>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div
            v-for="table in tables"
            :key="table.id"
            class="rounded-xl border p-4 text-center"
          >
            <div
              class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600"
            >
              <Utensils :size="20" />
            </div>
            <p class="mt-2 text-sm font-semibold">{{ table.name }}</p>
            <p class="mt-1 text-xs text-gray-500">{{ table.status }}</p>
          </div>
        </div>
      </section>
    </div>

    <div class="mt-6 flex flex-wrap gap-3">
      <RouterLink
        to="/waiter/tables"
        class="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
      >
        Select Table
      </RouterLink>

      <RouterLink
        to="/waiter/create-order"
        class="rounded-xl border bg-white px-5 py-3 text-sm font-semibold"
      >
        Create Order
      </RouterLink>
    </div>
  </div>
</template>
