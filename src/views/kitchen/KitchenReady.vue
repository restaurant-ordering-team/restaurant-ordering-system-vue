<script setup>
import { ref, inject, computed } from "vue";
import { CheckCircle } from "lucide-vue-next";

import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const completeOrder = inject("completeOrder");

const selectedOrder = ref(null);

const readyOrders = computed(() =>
  orders.value.filter((order) => order.status === "Ready"),
);
</script>

<template>
  <div class="space-y-5">
    <div class="flex items-center gap-3">
      <div class="bg-green-100 text-green-600 p-3 rounded-xl">
        <CheckCircle :size="26" />
      </div>

      <div>
        <h1 class="text-2xl font-bold">Ready Orders</h1>
        <p class="text-sm text-slate-500">
          Orders ready to be served to guests
        </p>
      </div>
    </div>

    <div class="bg-green-50 rounded-xl p-5">
      <p class="text-sm text-green-700">Total Ready Orders</p>
      <h2 class="text-3xl font-bold text-green-700">
        {{ readyOrders.length }}
      </h2>
    </div>

    <div
      v-if="readyOrders.length"
      class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
    >
      <div v-for="order in readyOrders" :key="order.id" class="space-y-2">
        <OrderCard :order="order" @view="selectedOrder = $event" />

        <button
          @click="completeOrder(order.id)"
          class="w-full bg-green-600 hover:bg-green-700 text-white rounded-lg py-2.5 text-sm font-semibold"
        >
          Complete Order
        </button>
      </div>
    </div>

    <div v-else class="bg-white rounded-xl">
      <KitchenEmptyState title="No ready orders" />
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
