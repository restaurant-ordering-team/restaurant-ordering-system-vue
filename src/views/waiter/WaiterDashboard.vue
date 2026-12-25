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
import { orderApi } from "../../api/orderApi";
import { tableApi } from "../../api/tableApi";
import { useCurrentUser } from "../../composables/useCurrentUser";

const { name: currentUserName } = useCurrentUser();
const orders = ref([]);
const tables = ref([]);
const loading = ref(true);
const error = ref("");

function unwrapList(value, keys = ["content", "items", "data", "results"]) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    const key = keys.find((candidate) => Object.hasOwn(current, candidate));
    if (!key) return [];
    current = current[key];
  }
  return Array.isArray(current) ? current : [];
}

async function loadData() {
  loading.value = true;
  error.value = "";
  try {
    const [orderResponse, tableResponse] = await Promise.all([orderApi.getAll(), tableApi.getAll()]);
    const remoteTables = unwrapList(tableResponse.data, ["content", "tables", "items", "data", "results"]);
    const tableById = new Map(remoteTables.map((table) => [String(table.id ?? table._id), table]));
    tables.value = remoteTables.map((table) => ({
      id: table.id ?? table._id,
      name: `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}`,
      capacity: Number(table.seats ?? 0),
      status: String(table.status).toUpperCase() === "OCCUPIED" ? "Occupied" : "Available",
    }));
    orders.value = unwrapList(orderResponse.data, ["content", "orders", "items", "data", "results"]).map((order) => {
      const session = order.session ?? order.diningSession ?? {};
      const table = tableById.get(String(session.tableId ?? order.tableId));
      const remarks = String(order.remarks || "");
      const location = remarks.match(/(?:^| · )Location:\s*([^·]+)/i)?.[1]?.trim() || "";
      const customer = remarks.match(/(?:^| · )Customer:\s*([^·]+)/i)?.[1]?.trim() || "Guest";
      return {
        id: order.id ?? order._id,
        table: table ? `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}` : "Table —",
        location,
        customer,
        total: Number(order.totalAmount || 0),
        status: String(order.status || "PENDING").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
        paymentStatus: String(session.status || "").toUpperCase() === "CLOSED" ? "Paid" : "Unpaid",
        createdAt: order.createdAt ?? order.created_at ?? null,
      };
    });
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load waiter workspace data.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadData);

const availableTables = computed(
  () => tables.value.filter((t) => t.status === "Available").length,
);

const pendingOrders = computed(
  () => orders.value.filter((o) => o.status === "Pending").length,
);

const todaySales = computed(() => {
  const today = new Date();
  return orders.value
    .filter((order) => {
      if (order.paymentStatus !== "Paid" || !order.createdAt) return false;
      const createdAt = new Date(order.createdAt);
      return Number.isFinite(createdAt.getTime()) && createdAt.toDateString() === today.toDateString();
    })
    .reduce((sum, order) => sum + Number(order.total || 0), 0);
});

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
    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="loading" role="status" class="mb-5 text-sm text-gray-500">Loading dashboard…</p>
    <div class="mb-8">
      <h1 class="text-2xl font-bold">Dashboard</h1>
      <p class="mt-1 text-sm text-gray-500">Welcome back, {{ currentUserName }}.</p>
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

        <div v-if="!orders.length && !loading" class="py-10 text-center text-gray-400">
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
            <p v-if="order.location" class="text-xs font-medium text-orange-700">
              Customer location: {{ order.location }}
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
