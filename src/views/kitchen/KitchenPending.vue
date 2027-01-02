<script setup>
import { ref, inject, computed } from "vue";
import { ClipboardList } from "lucide-vue-next";

import KitchenSearch from "../../components/kitchen/KitchenSearch.vue";
import KitchenFilter from "../../components/kitchen/KitchenFilter.vue";
import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const updateOrderStatus = inject("updateOrderStatus");

const search = ref("");
const selectedTable = ref("All");
const selectedOrder = ref(null);

const filteredOrders = computed(() => {
  return orders.value.filter((order) => {
    const matchesStatus = order.status === "Pending";

    const matchesTable =
      selectedTable.value === "All" || order.table === selectedTable.value;

    const matchesSearch =
      order.id.toLowerCase().includes(search.value.toLowerCase()) ||
      order.table.toLowerCase().includes(search.value.toLowerCase()) ||
      order.items.some((item) =>
        item.name.toLowerCase().includes(search.value.toLowerCase()),
      );

    return matchesStatus && matchesTable && matchesSearch;
  });
});

function handleUpdate(order) {
  updateOrderStatus(
    order.id,
    order.status === "Pending" ? "Preparing" : "Ready",
  );
}
</script>

<template>
  <div class="grid gap-5">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="flex items-center gap-3">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#fff1e8] text-[#c2410c]"><ClipboardList :size="24" /></span>
        <div>
          <h1 class="m-0 text-2xl font-bold text-[#231915]">Pending Orders</h1>
          <p class="mb-0 mt-1 text-sm text-[#786a61]">Review and start new kitchen tickets.</p>
        </div>
      </div>
      <span class="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8dfd6] bg-white px-3.5 py-2.5 text-sm font-semibold text-[#5a483d] shadow-sm"><span class="h-2 w-2 rounded-full bg-amber-500" />{{ filteredOrders.length }} pending</span>
    </header>

    <section class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_2px_12px_rgba(35,25,21,.05)] sm:p-5">
      <div class="mb-4 text-xs font-bold uppercase tracking-[.08em] text-[#8a7669]">Filter pending tickets</div>
      <div class="flex flex-col gap-3 border-t border-[#f0eae5] pt-4 md:flex-row md:items-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
        <p class="mb-0 text-xs font-medium text-[#786a61] md:ml-auto">{{ filteredOrders.length }} matching order{{ filteredOrders.length === 1 ? '' : 's' }}</p>
      </div>
    </section>

    <section
      v-if="filteredOrders.length"
      class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      <OrderCard
        v-for="order in filteredOrders"
        :key="order.id"
        :order="order"
        @update="handleUpdate"
        @view="selectedOrder = $event"
      />
    </section>

    <section v-else class="overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white">
      <KitchenEmptyState title="No pending orders" />
    </section>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
