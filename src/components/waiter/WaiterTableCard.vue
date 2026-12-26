<script setup>
import { Utensils } from "lucide-vue-next";

defineProps({
  table: {
    type: Object,
    required: true,
  },
  busy: {
    type: Boolean,
    default: false,
  },
});

defineEmits(["select"]);

const statusClasses = {
  Available: "bg-green-100 text-green-700",
  Occupied: "bg-red-100 text-red-700",
  Reserved: "bg-blue-100 text-blue-700",
};
</script>

<template>
  <button
    @click="$emit('select', table)"
    :disabled="table.status !== 'Available' || busy"
    class="w-full rounded-2xl border border-gray-100 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-70"
  >
    <div class="mb-4 flex items-center justify-between">
      <div
        class="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600"
      >
        <Utensils class="h-6 w-6" />
      </div>

      <span
        :class="[
          'rounded-full px-3 py-1 text-xs font-semibold',
          statusClasses[table.status],
        ]"
      >
        {{ table.status }}
      </span>
    </div>

    <h3 class="font-bold text-gray-800">
      {{ table.name }}
    </h3>

    <p class="mt-1 text-sm text-gray-500">{{ table.capacity }} Seats</p>
    <p class="mt-4 border-t border-gray-100 pt-3 text-xs font-semibold text-blue-600">
      {{ busy ? "Opening table session…" : table.status === "Available" ? "Open session & create order →" : "In use" }}
    </p>
  </button>
</template>
