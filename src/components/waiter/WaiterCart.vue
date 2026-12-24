<script setup>
defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  subtotal: Number,
  tax: Number,
  total: Number,
});

defineEmits(["increase", "decrease", "remove", "checkout"]);
</script>

<template>
  <div class="rounded-2xl bg-white p-5 shadow-sm">
    <h2 class="text-lg font-bold">Current Order</h2>

    <div v-if="!items.length" class="py-10 text-center">
      <p class="text-4xl">🛒</p>
      <p class="mt-3 text-sm text-gray-400">Your cart is empty</p>
    </div>

    <div v-else class="mt-5 space-y-4">
      <div
        v-for="item in items"
        :key="item.id"
        class="border-b border-gray-100 pb-4"
      >
        <div class="flex justify-between gap-2">
          <div>
            <h3 class="text-sm font-semibold">
              {{ item.name }}
            </h3>
            <p class="text-sm text-gray-500">
              ${{ Number(item.price).toFixed(2) }}
            </p>
          </div>

          <button
            @click="$emit('remove', item.id)"
            class="text-xs text-red-500"
          >
            Remove
          </button>
        </div>

        <div class="mt-3 flex items-center gap-3">
          <button
            @click="$emit('decrease', item.id)"
            class="rounded-lg bg-gray-100 px-3 py-1"
          >
            −
          </button>

          <span>{{ item.quantity }}</span>

          <button
            @click="$emit('increase', item.id)"
            class="rounded-lg bg-gray-100 px-3 py-1"
          >
            +
          </button>

          <span class="ml-auto font-semibold">
            ${{ (item.price * item.quantity).toFixed(2) }}
          </span>
        </div>
      </div>
    </div>

    <div class="mt-5 space-y-3 border-t pt-4">
      <div class="flex justify-between text-sm text-gray-500">
        <span>Subtotal</span>
        <span>${{ subtotal.toFixed(2) }}</span>
      </div>

      <div class="flex justify-between text-sm text-gray-500">
        <span>Tax (10%)</span>
        <span>${{ tax.toFixed(2) }}</span>
      </div>

      <div class="flex justify-between text-lg font-bold">
        <span>Total</span>
        <span>${{ total.toFixed(2) }}</span>
      </div>

      <button
        @click="$emit('checkout')"
        :disabled="!items.length"
        class="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-300"
      >
        Place Order
      </button>
    </div>
  </div>
</template>
