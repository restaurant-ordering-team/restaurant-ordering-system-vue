<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

const orders = ref([]);
const paymentMethod = ref("Cash");

const order = computed(() =>
  orders.value.find((o) => o.id === route.params.id),
);

onMounted(() => {
  orders.value = JSON.parse(localStorage.getItem("waiter_orders") || "[]");
});

function confirmPayment() {
  if (!order.value || order.value.paymentStatus === "Paid") return;

  if (!confirm(`Confirm payment of $${order.value.total.toFixed(2)}?`)) {
    return;
  }

  order.value.paymentStatus = "Paid";
  order.value.paymentMethod = paymentMethod.value;
  order.value.status = "Paid";

  const tables = JSON.parse(localStorage.getItem("waiter_tables") || "[]");

  const table = tables.find((t) => t.id === order.value.tableId);

  if (table) {
    table.status = "Available";
  }

  localStorage.setItem("waiter_orders", JSON.stringify(orders.value));
  localStorage.setItem("waiter_tables", JSON.stringify(tables));

  alert("Payment completed successfully!");
}

function printBill() {
  window.print();
}
</script>

<template>
  <div v-if="order" class="mx-auto max-w-3xl">
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Billing & Checkout</h1>
      <p class="text-sm text-gray-500">Review customer bill and payment.</p>
    </div>

    <div class="rounded-2xl bg-white p-6 shadow-sm print:shadow-none">
      <div class="border-b pb-5 text-center">
        <h2 class="text-2xl font-bold">Restaurant POS</h2>
        <p class="mt-1 text-sm text-gray-500">Payment Receipt</p>
        <p class="mt-4 font-semibold">{{ order.id }}</p>
      </div>

      <div class="my-5 space-y-2 text-sm">
        <p>Table: {{ order.table }}</p>
        <p>Customer: {{ order.customer }}</p>
        <p>Date: {{ new Date(order.createdAt).toLocaleString() }}</p>
      </div>

      <div class="border-t">
        <div
          v-for="item in order.items"
          :key="item.id"
          class="flex justify-between border-b py-4 text-sm"
        >
          <div>
            <p class="font-semibold">{{ item.name }}</p>
            <p class="text-gray-500">
              {{ item.quantity }} × ${{ item.price.toFixed(2) }}
            </p>
          </div>

          <p class="font-semibold">
            ${{ (item.price * item.quantity).toFixed(2) }}
          </p>
        </div>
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
          <span>Grand Total</span>
          <span>${{ order.total.toFixed(2) }}</span>
        </div>
      </div>

      <div class="mt-6 border-t pt-5 print-hidden">
        <p class="mb-3 font-semibold">Payment Method</p>

        <div class="grid grid-cols-3 gap-3">
          <button
            v-for="method in ['Cash', 'Card', 'QR Payment']"
            :key="method"
            @click="paymentMethod = method"
            :class="[
              'rounded-xl border p-3 text-sm font-semibold',
              paymentMethod === method
                ? 'border-blue-600 bg-blue-50 text-blue-600'
                : 'border-gray-200',
            ]"
          >
            {{ method }}
          </button>
        </div>
      </div>

      <div
        v-if="order.paymentStatus === 'Paid'"
        class="mt-6 rounded-xl bg-green-100 p-4 text-center font-semibold text-green-700"
      >
        Payment completed · {{ order.paymentMethod }}
      </div>

      <div class="mt-6 flex flex-wrap gap-3 print-hidden">
        <button
          @click="printBill"
          class="flex-1 rounded-xl border py-3 font-semibold"
        >
          Print Bill
        </button>

        <button
          v-if="order.paymentStatus !== 'Paid'"
          @click="confirmPayment"
          class="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white"
        >
          Confirm Payment
        </button>

        <button
          v-else
          @click="router.push('/waiter/orders')"
          class="flex-1 rounded-xl bg-green-600 py-3 text-white"
        >
          Done
        </button>
      </div>
    </div>
  </div>

  <div v-else class="rounded-2xl bg-white p-10 text-center">
    <h2 class="font-bold">Order not found</h2>
    <button @click="router.push('/waiter/orders')" class="mt-4 text-blue-600">
      Back to Orders
    </button>
  </div>
</template>
