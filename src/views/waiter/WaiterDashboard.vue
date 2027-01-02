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
    color: "bg-[#fff0e6] text-[#c2410c]",
  },
  {
    label: "Available Tables",
    value: availableTables.value,
    icon: Armchair,
    color: "bg-[#e9f5ee] text-[#247a52]",
  },
  {
    label: "Pending Orders",
    value: pendingOrders.value,
    icon: Clock,
    color: "bg-[#fff4dc] text-[#a66a0b]",
  },
  {
    label: "Today Sales",
    value: "$" + todaySales.value.toFixed(2),
    icon: DollarSign,
    color: "bg-[#f0ebfa] text-[#7250a5]",
  },
]);
</script>

<template>
  <div class="space-y-7">
    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="loading" role="status" class="mb-5 text-sm text-gray-500">Loading dashboard…</p>
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="mb-1 text-xs font-bold uppercase tracking-[0.15em] text-[#a17b65]">Service overview</p>
        <h1 class="text-2xl font-bold tracking-tight text-[#231915] sm:text-3xl">Good to see you, {{ currentUserName }}</h1>
        <p class="mt-1 text-sm text-gray-500">Here’s what’s happening across the floor today.</p>
      </div>
      <RouterLink to="/waiter/create-order" class="inline-flex items-center justify-center rounded-xl bg-[#c2410c] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-[#c2410c]/20 transition hover:bg-[#9a3412]">
        <ClipboardList :size="17" class="mr-2" /> Create an order
      </RouterLink>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_3px_14px_rgba(35,25,21,.045)] transition hover:-translate-y-0.5 hover:shadow-md"
      >
        <div class="flex items-center justify-between">
          <div>
            <p class="text-xs font-semibold uppercase tracking-wide text-[#8a7669]">{{ stat.label }}</p>
            <h2 class="mt-2 text-2xl font-bold tracking-tight text-[#231915]">{{ stat.value }}</h2>
          </div>

          <div :class="['rounded-2xl p-3.5', stat.color]">
            <component :is="stat.icon" :size="24" />
          </div>
        </div>
      </div>
    </div>

    <div class="grid gap-5 xl:grid-cols-2">
      <section class="rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_3px_14px_rgba(35,25,21,.045)] sm:p-6">
        <div class="mb-3 flex items-center justify-between">
          <div><p class="text-xs font-bold uppercase tracking-[0.13em] text-[#a17b65]">Latest activity</p><h2 class="mt-1 text-lg font-bold text-[#231915]">Recent orders</h2></div>
          <RouterLink to="/waiter/orders" class="rounded-lg px-3 py-2 text-sm font-semibold text-[#c2410c] hover:bg-[#fff4ed]">
            View All
          </RouterLink>
        </div>

        <div v-if="!orders.length && !loading" class="py-10 text-center text-gray-400">
          No orders yet.
        </div>

        <div
          v-for="order in orders.slice(0, 5)"
          :key="order.id"
          class="flex items-center justify-between gap-4 border-b border-[#f0e9e3] py-4 last:border-0"
        >
          <div>
            <p class="font-semibold text-[#231915]">Order #{{ order.id }}</p>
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

      <section class="rounded-2xl border border-[#e8dfd6] bg-white p-5 shadow-[0_3px_14px_rgba(35,25,21,.045)] sm:p-6">
        <div class="mb-4 flex items-center justify-between">
          <div><p class="text-xs font-bold uppercase tracking-[0.13em] text-[#a17b65]">Floor status</p><h2 class="mt-1 text-lg font-bold text-[#231915]">Table overview</h2></div>
          <RouterLink to="/waiter/tables" class="rounded-lg px-3 py-2 text-sm font-semibold text-[#c2410c] hover:bg-[#fff4ed]">
            View All
          </RouterLink>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div
            v-for="table in tables"
            :key="table.id"
            class="rounded-xl border border-[#eee5dd] bg-[#fffdfa] p-4 text-center transition hover:border-[#e9b99d] hover:bg-[#fff8f3]"
          >
            <div
              class="mx-auto flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff0e6] text-[#c2410c]"
            >
              <Utensils :size="20" />
            </div>
            <p class="mt-2 text-sm font-semibold">{{ table.name }}</p>
            <p class="mt-1 text-xs text-gray-500">{{ table.status }}</p>
          </div>
        </div>
      </section>
    </div>

  </div>
</template>
