<script setup>
defineProps({
  order: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["view"]);

function formatPrice(price) {
  return Number(price || 0).toFixed(2);
}
</script>

<template>
  <div class="rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md">
    <div class="mb-4 flex items-center justify-between">
      <div>
        <h3 class="font-bold text-gray-800">
          {{ order.id }}
        </h3>
        <p class="text-sm text-gray-500">
          {{ order.table }}
        </p>
        <p v-if="order.location" class="mt-1 text-xs font-medium text-orange-700">
          Customer location: {{ order.location }}
        </p>
      </div>

      <span
        class="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700"
      >
        {{ order.status }}
      </span>
    </div>

    <div class="mb-4 space-y-2">
      <div
        v-for="item in order.items"
        :key="item.id"
        class="flex justify-between text-sm"
      >
        <span class="text-gray-600">
          {{ item.name }} × {{ item.quantity }}
        </span>

        <span class="font-medium">
          ${{ formatPrice(item.price * item.quantity) }}
        </span>
      </div>
    </div>

    <div class="flex justify-between border-t py-3">
      <span class="font-semibold">Total</span>
      <span class="font-bold text-blue-600">
        ${{ formatPrice(order.total) }}
      </span>
    </div>

    <div class="mb-4 text-sm text-gray-500">
      Payment: {{ order.paymentStatus }}
    </div>

    <button
      @click="emit('view', order)"
      class="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700"
    >
      View Details →
    </button>
  </div>
</template>
