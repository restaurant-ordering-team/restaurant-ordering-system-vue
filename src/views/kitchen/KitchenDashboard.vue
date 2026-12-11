<script setup>
import { inject, ref, computed } from "vue";
import { RouterLink } from "vue-router";
import { ClipboardList, ArrowRight, Clock } from "lucide-vue-next";

import KitchenStats from "../../components/kitchen/KitchenStats.vue";
import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";

const orders = inject("kitchenOrders");
const counts = inject("kitchenCounts");
const updateOrderStatus = inject("updateOrderStatus");

const selectedOrder = ref(null);

const latestOrders = computed(() => orders.value.slice(0, 4));

function handleUpdate(order) {
  if (order.status === "Pending") {
    updateOrderStatus(order.id, "Preparing");
  } else if (order.status === "Preparing") {
    updateOrderStatus(order.id, "Ready");
  }
}
</script>

<template>
  <div class="space-y-6">
    <div
      class="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <div>
        <h1 class="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p class="text-sm text-slate-500 mt-1">
          Welcome to the Kitchen Management System
        </p>
      </div>

      <div class="text-sm text-slate-500">
        Today: {{ new Date().toLocaleDateString() }}
      </div>
    </div>

    <KitchenStats :counts="counts" />

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div class="lg:col-span-2 space-y-4">
        <div class="flex justify-between items-center">
          <h2 class="text-lg font-bold">Recent Orders</h2>

          <RouterLink
            to="/kitchen/orders"
            class="text-sm text-blue-600 font-semibold flex items-center gap-1"
          >
            View All
            <ArrowRight :size="16" />
          </RouterLink>
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-2 gap-4">
          <OrderCard
            v-for="order in latestOrders"
            :key="order.id"
            :order="order"
            @update="handleUpdate"
            @view="selectedOrder = $event"
          />
        </div>
      </div>

      <div class="space-y-4">
        <h2 class="text-lg font-bold">Kitchen Status</h2>

        <div class="bg-white rounded-xl shadow-sm p-5 space-y-5">
          <div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-slate-600">Pending</span>
              <span class="font-bold text-orange-600">
                {{ counts.pending }}
              </span>
            </div>
            <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-orange-500 rounded-full"
                :style="{
                  width: `${counts.all ? (counts.pending / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>

          <div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-slate-600">Preparing</span>
              <span class="font-bold text-blue-600">
                {{ counts.preparing }}
              </span>
            </div>
            <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-blue-500 rounded-full"
                :style="{
                  width: `${counts.all ? (counts.preparing / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>

          <div>
            <div class="flex justify-between text-sm mb-2">
              <span class="text-slate-600">Ready</span>
              <span class="font-bold text-green-600">
                {{ counts.ready }}
              </span>
            </div>
            <div class="h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                class="h-full bg-green-500 rounded-full"
                :style="{
                  width: `${counts.all ? (counts.ready / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>
        </div>

        <div class="bg-blue-700 rounded-xl p-5 text-white">
          <div class="flex items-center gap-2 mb-3">
            <Clock :size="20" />
            <h3 class="font-bold">Kitchen Workload</h3>
          </div>

          <p class="text-3xl font-bold">
            {{ counts.pending + counts.preparing }}
          </p>
          <p class="text-sm text-blue-100 mt-1">Orders in progress</p>
        </div>
      </div>
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
