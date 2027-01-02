<script setup>
import { ref, inject, computed } from "vue";
import { CheckCircle } from "lucide-vue-next";

import KitchenSearch from "../../components/kitchen/KitchenSearch.vue";
import KitchenFilter from "../../components/kitchen/KitchenFilter.vue";
import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const completeOrder = inject("completeOrder");

const selectedOrder = ref(null);
const search = ref("");
const selectedTable = ref("All");

const readyOrders = computed(() => {
  const query = search.value.trim().toLowerCase();
  return orders.value.filter((order) => {
    if (order.status !== "Ready") return false;
    if (selectedTable.value !== "All" && order.table !== selectedTable.value) return false;
    return !query || `${order.id} ${order.table} ${order.customer} ${order.items.map((item) => item.name).join(" ")}`.toLowerCase().includes(query);
  });
});
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff1e8] text-[#c2410c]"><CheckCircle :size="25" /></span>
        <div>
          <h1 class="m-0 text-2xl font-bold text-[#231915]">Ready Orders</h1>
          <p class="mb-0 mt-1 text-sm text-[#786a61]">Orders ready to be served to guests.</p>
        </div>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8dfd6] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#5a483d] shadow-sm"><span class="h-2 w-2 rounded-full bg-emerald-500" />{{ readyOrders.length }} ready</span>
    </header>

    <section class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-5">
      <div class="mb-4 text-xs font-bold uppercase tracking-[.08em] text-[#8a7669]">Find ready tickets</div>
      <div class="flex flex-col gap-3 border-t border-[#f0eae5] pt-4 md:flex-row md:items-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
        <p class="mb-0 text-xs font-medium text-[#786a61] md:ml-auto">{{ readyOrders.length }} matching order{{ readyOrders.length === 1 ? '' : 's' }}</p>
      </div>
    </section>

    <section
      v-if="readyOrders.length"
      class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      <div v-for="order in readyOrders" :key="order.id" class="flex flex-col gap-3">
        <OrderCard :order="order" @view="selectedOrder = $event" />

        <button
          @click="completeOrder(order.id)"
          class="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#c2410c] px-4 text-sm font-bold text-white shadow-sm transition hover:bg-[#9a3412]"
        >
          Complete Order
        </button>
      </div>
    </section>

    <section v-else class="overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white">
      <KitchenEmptyState title="No ready orders" />
    </section>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
