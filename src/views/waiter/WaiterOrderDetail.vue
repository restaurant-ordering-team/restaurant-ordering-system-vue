<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";

const route = useRoute();
const router = useRouter();

const orders = ref([]);
const order = computed(() =>
  orders.value.find((o) => o.id === route.params.id),
);

function loadOrders() {
  orders.value = JSON.parse(localStorage.getItem("waiter_orders") || "[]");
}

onMounted(loadOrders);

function updateStatus(status) {
  if (!order.value) return;

  order.value.status = status;

  localStorage.setItem("waiter_orders", JSON.stringify(orders.value));
}

function cancelOrder() {
  if (!order.value || order.value.paymentStatus === "Paid") return;

  if (!confirm("Are you sure you want to cancel this order?")) return;

  order.value.status = "Cancelled";

  const tables = JSON.parse(localStorage.getItem("waiter_tables") || "[]");

  const table = tables.find((t) => t.id === order.value.tableId);

  if (table) table.status = "Available";

  localStorage.setItem("waiter_tables", JSON.stringify(tables));
  localStorage.setItem("waiter_orders", JSON.stringify(orders.value));

  router.push("/waiter/orders");
}
</script>

<template>
  <div v-if="order">
    <div class="mb-6">
      <RouterLink to="/waiter/orders" class="text-sm text-blue-600">
        ← Back to Orders
      </RouterLink>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold">{{ order.id }}</h1>
          <p class="text-sm text-gray-500">{{ order.table }}</p>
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
          <p>Created: {{ new Date(order.createdAt).toLocaleString() }}</p>
          <p>Notes: {{ order.notes || "No notes" }}</p>
        </div>

        <div class="mt-6 space-y-2">
          <button
            v-for="status in ['Preparing', 'Ready', 'Served']"
            :key="status"
            :disabled="
              order.paymentStatus === 'Paid' || order.status === 'Cancelled'
            "
            @click="updateStatus(status)"
            class="w-full rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-gray-50 disabled:opacity-40"
          >
            Mark {{ status }}
          </button>

          <button
            v-if="
              order.paymentStatus !== 'Paid' && order.status !== 'Cancelled'
            "
            @click="router.push(`/waiter/billing/${order.id}`)"
            class="w-full rounded-xl bg-blue-600 py-3 text-white"
          >
            Proceed to Billing
          </button>

          <button
            v-if="
              order.paymentStatus !== 'Paid' && order.status !== 'Cancelled'
            "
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
