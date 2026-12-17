<script setup>
defineProps({
  product: {
    type: Object,
    required: true,
  },
});

defineEmits(["add"]);
</script>

<template>
  <div
    class="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
  >
    <img
      :src="product.image"
      :alt="product.name"
      class="h-40 w-full object-cover"
    />

    <div class="p-4">
      <p class="text-xs font-semibold text-blue-600">
        {{ product.category }}
      </p>

      <h3 class="mt-1 font-bold text-gray-800">
        {{ product.name }}
      </h3>

      <div class="mt-4 flex items-center justify-between">
        <span class="text-lg font-bold text-blue-600">
          ${{ Number(product.price).toFixed(2) }}
        </span>

        <button
          @click="$emit('add', product)"
          :disabled="!product.available"
          class="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-300"
        >
          + Add
        </button>
      </div>
    </div>
  </div>
</template>
