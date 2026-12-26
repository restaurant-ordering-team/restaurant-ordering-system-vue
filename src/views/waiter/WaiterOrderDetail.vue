<script setup>
import { ref, onMounted } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { orderApi } from "../../api/orderApi";
import { tableApi } from "../../api/tableApi";

const route = useRoute();
const router = useRouter();
const order = ref(null);
const loading = ref(true);
const saving = ref(false);
const error = ref("");
const notice = ref("");

function unwrapList(value) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    current = current.content ?? current.tables ?? current.items ?? current.data ?? current.results;
  }
  return Array.isArray(current) ? current : [];
}

async function loadOrder() {
  loading.value = true;
  error.value = "";
  try {
    const [{ data }, tablesResponse] = await Promise.all([
      orderApi.getById(route.params.id),
      tableApi.getAll(),
    ]);
    const apiOrder = data?.order || data;
    const sessionId = apiOrder.sessionId ?? apiOrder.diningSessionId;
    let table = null;
    if (sessionId != null) {
      const { data: sessionData } = await tableApi.getSession(sessionId);
      const session = sessionData?.session || sessionData;
      table = unwrapList(tablesResponse.data).find((entry) => String(entry.id ?? entry._id) === String(session.tableId));
    }
    const lines = Array.isArray(apiOrder.items) ? apiOrder.items : [];
    const subtotal = lines.reduce((sum, item) => sum + Number(item.lineTotal ?? Number(item.priceAtPurchase || 0) * Number(item.quantity || 0)), 0);
    const remarkParts = String(apiOrder.remarks || "").split(" · ").filter(Boolean);
    const locationRemark = remarkParts.find((part) => /^Location:/i.test(part));
    const customerRemark = remarkParts.find((part) => /^Customer:/i.test(part));
    order.value = {
      id: apiOrder.id ?? apiOrder._id,
      sessionId,
      table: table ? `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}` : `Session ${sessionId ?? "—"}`,
      customer: customerRemark ? customerRemark.replace(/^Customer:\s*/i, "") : "Guest",
      location: locationRemark ? locationRemark.replace(/^Location:\s*/i, "") : "",
      notes: remarkParts.filter((part) => !/^Location:/i.test(part) && !/^Customer:/i.test(part)).join(" · "),
      items: lines.map((item) => ({ id: item.id, name: item.menuItemName || item.name || "Menu item", quantity: item.quantity, price: item.priceAtPurchase ?? item.price ?? 0 })),
      subtotal,
      tax: 0,
      total: Number(apiOrder.totalAmount ?? subtotal),
      status: String(apiOrder.status || "PENDING").replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()),
      paymentStatus: "Managed by cashier",
      createdAt: apiOrder.createdAt || apiOrder.submittedAt,
    };
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load this order.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadOrder);

async function updateStatus(status) {
  if (!order.value || saving.value) return;
  saving.value = true;
  error.value = "";
  try {
    await orderApi.updateStatus(order.value.id, status.toUpperCase());
    order.value.status = status;
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not update the order status.";
  } finally {
    saving.value = false;
  }
}

async function prepareBill() {
  if (!order.value?.sessionId || saving.value) return;
  saving.value = true;
  error.value = "";
  notice.value = "";
  try {
    const { data } = await tableApi.getSession(order.value.sessionId);
    const session = data?.session || data;
    if (String(session.status).toUpperCase() === "OPEN") {
      await tableApi.billSession(order.value.sessionId, { discountAmount: 0, taxRate: 0 });
    }
    notice.value = "The bill is ready for the cashier to collect.";
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not prepare this session's bill.";
  } finally {
    saving.value = false;
  }
}

async function cancelOrder() {
  if (!order.value || saving.value || !window.confirm("Cancel this order?")) return;
  await updateStatus("Canceled");
  if (!error.value) router.push("/waiter/orders");
}
</script>

<template>
  <p v-if="loading" role="status" class="rounded-2xl bg-white p-8 text-center text-gray-500">Loading order…</p>
  <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
  <p v-if="notice" role="status" class="mb-5 rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-800">{{ notice }}</p>
  <div v-if="order">
    <div class="mb-6">
      <RouterLink to="/waiter/orders" class="text-sm text-blue-600">
        ← Back to Orders
      </RouterLink>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">{{ order.id }}</h1>
          <p class="text-sm text-gray-500">{{ order.table }} · Dining session #{{ order.sessionId }}</p>
        </div>

        <span class="rounded-full bg-blue-100 px-4 py-2 text-sm text-blue-700">
          {{ order.status }}
        </span>
      </div>
    </div>

    <div class="grid items-start gap-6 lg:grid-cols-3">
      <section class="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
        <h2 class="mb-5 text-lg font-bold">Order Items</h2>

        <div
          v-for="item in order.items"
          :key="item.id"
          class="flex justify-between border-b py-4"
        >
          <div>
            <p class="font-semibold">{{ item.name }}</p>
            <p class="text-sm text-gray-500">Quantity: {{ item.quantity }}</p>
          </div>

          <p class="font-semibold">
            ${{ (item.price * item.quantity).toFixed(2) }}
          </p>
        </div>

        <div class="mt-5 space-y-3">
          <div class="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${{ order.subtotal.toFixed(2) }}</span>
          </div>

          <div class="flex justify-between text-sm">
            <span>Tax</span>
            <span>${{ order.tax.toFixed(2) }}</span>
          </div>

          <div class="flex justify-between border-t pt-4 text-xl font-bold">
            <span>Total</span>
            <span>${{ order.total.toFixed(2) }}</span>
          </div>
        </div>
      </section>

      <section class="rounded-2xl bg-white p-6 shadow-sm">
        <h2 class="mb-4 font-bold">Order Information</h2>

        <div class="space-y-3 text-sm">
          <p>
            Customer: <strong>{{ order.customer }}</strong>
          </p>
          <p>
            Table: <strong>{{ order.table }}</strong>
          </p>
          <p>
            Payment: <strong>{{ order.paymentStatus }}</strong>
          </p>
          <p>Created: {{ order.createdAt ? new Date(order.createdAt).toLocaleString() : '—' }}</p>
          <p>Notes: {{ order.notes || "No notes" }}</p>
      <p v-if="order.location" class="font-semibold text-orange-700">Customer location: {{ order.location }}</p>
        </div>

        <div class="mt-6 space-y-2">
          <button
            v-for="status in ['Preparing', 'Ready', 'Served']"
            :key="status"
            :disabled="
              saving || order.status === 'Canceled' || order.status === 'Completed'
            "
            @click="updateStatus(status)"
            class="w-full rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-40"
          >
            Mark {{ status }}
          </button>

          <button
            v-if="order.status !== 'Canceled' && order.status !== 'Completed'"
            :disabled="saving"
            @click="prepareBill"
            class="w-full rounded-xl bg-blue-600 py-3 text-white disabled:opacity-50"
          >
            {{ saving ? 'Preparing bill…' : 'Prepare bill for cashier' }}
          </button>

          <button
            v-if="
              order.status !== 'Canceled' && order.status !== 'Completed'
            "
            :disabled="saving"
            @click="cancelOrder"
            class="w-full rounded-xl bg-red-50 py-3 text-red-600"
          >
            Cancel Order
          </button>
        </div>
      </section>
    </div>
  </div>

  <div v-else class="rounded-2xl bg-white p-10 text-center">
    <h2 class="font-bold">Order not found</h2>
    <RouterLink to="/waiter/orders" class="mt-4 inline-block text-blue-600">
      Back to Orders
    </RouterLink>
  </div>
</template>
