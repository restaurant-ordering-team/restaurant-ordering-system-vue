<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import WaiterTableCard from "../../components/waiter/WaiterTableCard.vue";

const router = useRouter();
const filter = ref("All");
const tables = ref([]);

const defaultTables = [
  { id: 1, name: "Table 01", capacity: 4, status: "Available" },
  { id: 2, name: "Table 02", capacity: 2, status: "Available" },
  { id: 3, name: "Table 03", capacity: 6, status: "Available" },
  { id: 4, name: "Table 04", capacity: 4, status: "Available" },
  { id: 5, name: "Table 05", capacity: 4, status: "Available" },
  { id: 6, name: "Table 06", capacity: 8, status: "Available" },
  { id: 7, name: "Table 07", capacity: 2, status: "Occupied" },
  { id: 8, name: "Table 08", capacity: 6, status: "Reserved" },
];

onMounted(() => {
  tables.value =
    JSON.parse(localStorage.getItem("waiter_tables") || "null") ||
    defaultTables;

  localStorage.setItem("waiter_tables", JSON.stringify(tables.value));
});

const filteredTables = computed(() =>
  filter.value === "All"
    ? tables.value
    : tables.value.filter((t) => t.status === filter.value),
);

function chooseTable(table) {
  if (table.status !== "Available") return;

  localStorage.setItem("waiter_selected_table", JSON.stringify(table.id));
  router.push("/waiter/create-order");
}
</script>

<template>
  <div>
    <div class="mb-6">
      <h1 class="text-2xl font-bold">Restaurant Tables</h1>
      <p class="mt-1 text-sm text-gray-500">
        Select an available table to create an order.
      </p>
    </div>

    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="status in ['All', 'Available', 'Occupied', 'Reserved']"
        :key="status"
        @click="filter = status"
        :class="[
          'rounded-xl px-5 py-2 text-sm font-semibold',
          filter === status
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-600',
        ]"
      >
        {{ status }}
      </button>
    </div>

    <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <WaiterTableCard
        v-for="table in filteredTables"
        :key="table.id"
        :table="table"
        @select="chooseTable"
      />
    </div>
  </div>
</template>
