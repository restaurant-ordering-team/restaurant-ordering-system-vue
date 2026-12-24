<script setup>
import { ref, inject, computed } from "vue";
import { ClipboardList } from "lucide-vue-next";
import { useI18n } from "../../stores/i18n";

import KitchenSearch from "../../components/kitchen/KitchenSearch.vue";
import KitchenStatusTabs from "../../components/kitchen/KitchenStatusTabs.vue";
import KitchenFilter from "../../components/kitchen/KitchenFilter.vue";
import OrderCard from "../../components/kitchen/OrderCard.vue";
import OrderDetails from "../../components/kitchen/OrderDetails.vue";
import KitchenEmptyState from "../../components/kitchen/KitchenEmptyState.vue";

const orders = inject("kitchenOrders");
const updateOrderStatus = inject("updateOrderStatus");
const { t } = useI18n();

const search = ref("");
const activeTab = ref("All");
const selectedTable = ref("All");
const selectedOrder = ref(null);

const tabs = [
  { label: "All", value: "All" },
  { label: t("kitchen.pending"), value: "Pending" },
  { label: t("kitchen.preparing"), value: "Preparing" },
  { label: t("kitchen.ready"), value: "Ready" },
];

const filteredOrders = computed(() => {
  return orders.value.filter((order) => {
    const matchesStatus =
      activeTab.value === "All" || order.status === activeTab.value;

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
    <div class="flex items-center gap-3">
      <div class="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff1e8] text-[#c2410c]">
        <ClipboardList :size="24" />
      </div>

      <div>
        <h1 class="text-2xl font-bold text-[#231915]">{{ t('kitchen.allOrders') }}</h1>
        <p class="mt-1 text-sm text-[#786a61]">{{ t('kitchen.manageOrders') }}</p>
      </div>
    </div>

    <div class="rounded-2xl border border-[#e8dfd6] bg-white p-4 shadow-[0_8px_30px_rgba(35,25,21,.05)] sm:p-5">
      <div class="grid gap-4">
      <KitchenStatusTabs v-model="activeTab" :tabs="tabs" />

      <div class="flex flex-col gap-3 md:flex-row md:items-center">
        <KitchenSearch v-model="search" />
        <KitchenFilter v-model="selectedTable" />
      </div>

      <p class="text-xs font-medium text-[#786a61]">{{ t('kitchen.found', { count: filteredOrders.length }) }}</p>
      </div>
    </div>

    <div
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
    </div>

    <div v-else class="rounded-2xl border border-[#e8dfd6] bg-white">
      <KitchenEmptyState />
    </div>

    <OrderDetails :order="selectedOrder" @close="selectedOrder = null" />
  </div>
</template>
