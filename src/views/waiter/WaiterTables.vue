<script setup>
import { ref, computed, onMounted } from "vue";
import { useRouter } from "vue-router";
import WaiterTableCard from "../../components/waiter/WaiterTableCard.vue";
import { tableApi } from "../../api/tableApi";

const router = useRouter();
const filter = ref("All");
const tables = ref([]);
const loading = ref(false);
const error = ref("");

function unwrapList(value) {
  let current = value;
  for (let depth = 0; depth < 5; depth += 1) {
    if (Array.isArray(current)) return current;
    if (!current || typeof current !== "object") return [];
    current = current.content ?? current.tables ?? current.items ?? current.data ?? current.results;
  }
  return Array.isArray(current) ? current : [];
}

async function loadTables() {
  loading.value = true;
  error.value = "";
  try {
    const { data } = await tableApi.getAll();
    tables.value = unwrapList(data).map((table) => ({
      id: table.id ?? table._id,
      name: `Table ${String(table.tableNumber ?? table.id).padStart(2, "0")}`,
      capacity: Number(table.seats ?? table.capacity ?? 0),
      status: String(table.status || "AVAILABLE").toUpperCase() === "OCCUPIED" ? "Occupied" : "Available",
    }));
  } catch (requestError) {
    error.value = requestError.response?.data?.message || "Could not load restaurant tables. Please try again.";
  } finally {
    loading.value = false;
  }
}

onMounted(loadTables);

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
        v-for="status in ['All', 'Available', 'Occupied']"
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

    <p v-if="error" role="alert" class="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{{ error }}</p>
    <p v-else-if="loading" role="status" class="mb-5 text-sm text-gray-500">Loading tables…</p>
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
