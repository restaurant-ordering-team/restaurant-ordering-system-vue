<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import WaiterOrderCard from "../../components/waiter/WaiterOrderCard.vue";
import { orderApi } from "../../api/orderApi";
import { tableApi } from "../../api/tableApi";

const router = useRouter();
const orders = ref([]);
const filter = ref("All");
const loading = ref(true);
const error = ref("");

function unwrapList(value) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    current = current.content ?? current.tables ?? current.items ?? current.data ?? current.results;
  }
  return Array.isArray(current) ? current : [];
}

async function loadOrders() {
  loading.value = true;
  error.value = "";
  try {
    const [orderResponse, tableResponse] = await Promise.all([orderApi.getAll(), tableApi.getAll()]);
    const tables = unwrapList(tableResponse.data);
    orders.value = unwrapList(orderResponse.data, ["content", "orders", "items", "data", "results"]).map((order) => {
      const session = order.session ?? order.diningSession ?? {};
      const table = tables.find((entry) => String(entry.id ?? entry._id) === String(session.tableId ?? order.tableId));
      const lines = Array.isArray(order.items) ? order.items : [];
      const location = String(order.remarks || '').match(/(?:^| · )Location:\s*([^·]+)/i)?.[1]?.trim() || '';
      return {
        id: order.id ?? order._id,
        table: table ? `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}` : `Session ${order.sessionId ?? "—"}`,
        location,
        items: lines.map((item) => ({
          id: item.id,
          name: item.menuItemName || item.name || "Menu item",
          quantity: item.quantity,
          price: Number(item.priceAtPurchase ?? item.price ?? 0),
        })),
        total: Number(order.totalAmount || 0),
        status: String(order.status || "PENDING").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
        paymentStatus: String(session.status || "OPEN").toUpperCase() === "CLOSED" ? "Paid" : "Unpaid",
        sessionId: order.sessionId,
      };
    });
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load orders. Please retry.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadOrders);

const filteredOrders = computed(() =>
  filter.value === "All"
    ? orders.value
    : filter.value === "Unpaid"
      ? orders.value.filter((o) => o.paymentStatus !== "Paid")
      : filter.value === "Paid"
        ? orders.value.filter((o) => o.paymentStatus === "Paid")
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
          'Submitted',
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

    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="loading" role="status" class="mb-5 text-sm text-gray-500">Loading orders…</p>

    <div
      v-else-if="!filteredOrders.length"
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
