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
  <div class="d-grid gap-4">
    <div
      class="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3"
    >
      <div>
        <h1 class="h2 fw-bold text-body-emphasis mb-1">Dashboard</h1>
        <p class="small text-secondary mb-0">
          Welcome to the Kitchen Management System
        </p>
      </div>

      <div class="small text-secondary">
        Today: {{ new Date().toLocaleDateString() }}
      </div>
    </div>

    <KitchenStats :counts="counts" />

    <div class="row g-4">
      <div class="col-12 col-xxl-8 d-grid gap-3">
        <div class="d-flex justify-content-between align-items-center">
          <h2 class="h5 fw-bold mb-0">Recent Orders</h2>

          <RouterLink
            to="/kitchen/orders"
            class="btn btn-link btn-sm text-decoration-none d-flex align-items-center gap-1"
          >
            View All
            <ArrowRight :size="16" />
          </RouterLink>
        </div>

        <div class="row row-cols-1 row-cols-xl-2 g-3">
          <OrderCard
            v-for="order in latestOrders"
            :key="order.id"
            :order="order"
            class="col"
            @update="handleUpdate"
            @view="selectedOrder = $event"
          />
        </div>
      </div>

      <div class="col-12 col-xxl-4 d-grid gap-3 align-content-start">
        <h2 class="h5 fw-bold mb-0">Kitchen Status</h2>

        <div class="card border-0 shadow-sm"><div class="card-body p-4 d-grid gap-4">
          <div>
            <div class="d-flex justify-content-between small mb-2">
              <span class="text-secondary">Pending</span>
              <span class="fw-bold text-warning-emphasis">
                {{ counts.pending }}
              </span>
            </div>
            <div class="progress" role="progressbar" :aria-valuenow="counts.pending" :aria-valuemax="counts.all" :aria-label="`${counts.pending} pending orders`">
              <div
                class="progress-bar bg-warning"
                :style="{
                  width: `${counts.all ? (counts.pending / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>

          <div>
            <div class="d-flex justify-content-between small mb-2">
              <span class="text-secondary">Preparing</span>
              <span class="fw-bold text-primary">
                {{ counts.preparing }}
              </span>
            </div>
            <div class="progress" role="progressbar" :aria-valuenow="counts.preparing" :aria-valuemax="counts.all" :aria-label="`${counts.preparing} preparing orders`">
              <div
                class="progress-bar"
                :style="{
                  width: `${counts.all ? (counts.preparing / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>

          <div>
            <div class="d-flex justify-content-between small mb-2">
              <span class="text-secondary">Ready</span>
              <span class="fw-bold text-success">
                {{ counts.ready }}
              </span>
            </div>
            <div class="progress" role="progressbar" :aria-valuenow="counts.ready" :aria-valuemax="counts.all" :aria-label="`${counts.ready} ready orders`">
              <div
                class="progress-bar bg-success"
                :style="{
                  width: `${counts.all ? (counts.ready / counts.all) * 100 : 0}%`,
                }"
              />
            </div>
          </div>
        </div>
        </div>

        <div class="card border-0 bg-primary text-white shadow-sm"><div class="card-body p-4">
          <div class="d-flex align-items-center gap-2 mb-3">
            <Clock :size="20" />
            <h3 class="h6 fw-bold mb-0">Kitchen Workload</h3>
          </div>

          <p class="display-5 fw-bold mb-0">
            {{ counts.pending + counts.preparing }}
          </p>
          <p class="small text-white-50 mt-1 mb-0">Orders in progress</p>
        </div>
        </div>
      </div>
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
