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
  <div class="d-grid gap-4">
    <div class="d-flex align-items-center gap-3">
      <div class="bg-success-subtle text-success p-3 rounded-3">
        <CheckCircle :size="26" />
      </div>

      <div>
        <h1 class="h2 fw-bold mb-1">Ready Orders</h1>
        <p class="small text-secondary mb-0">
          Orders ready to be served to guests
        </p>
      </div>
    </div>

    <div class="card border-0 bg-success-subtle shadow-sm"><div class="card-body p-4">
      <p class="small text-success-emphasis mb-1">Total Ready Orders</p>
      <h2 class="display-6 fw-bold text-success-emphasis mb-0">
        {{ readyOrders.length }}
      </h2>
    </div></div>

    <div
      v-if="readyOrders.length"
      class="row row-cols-1 row-cols-md-2 row-cols-xl-3 g-3"
    >
      <div v-for="order in readyOrders" :key="order.id" class="col d-grid gap-2 align-content-start">
        <OrderCard :order="order" @view="selectedOrder = $event" />

        <button
          @click="completeOrder(order.id)"
          class="btn btn-success w-100"
        >
          Complete Order
        </button>
      </div>
    </div>

    <div v-else class="card border-0 shadow-sm">
      <KitchenEmptyState title="No ready orders" />
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
