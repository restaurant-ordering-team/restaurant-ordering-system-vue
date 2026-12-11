<script setup>
import { inject } from "vue";
import OrderStatusBadge from "./OrderStatusBadge.vue";
import OrderActionButton from "./OrderActionButton.vue";
import KitchenEmptyState from "./KitchenEmptyState.vue";

defineProps({
  orders: {
    type: Array,
    required: true,
  },
});

const updateOrderStatus = inject("updateOrderStatus");
</script>

<template>
  <div class="bg-white rounded-xl shadow-sm overflow-hidden">
    <div class="overflow-x-auto">
      <table class="w-full text-left whitespace-nowrap">
        <thead class="bg-slate-50 text-slate-600 text-sm">
          <tr>
            <th class="px-5 py-4">Order ID</th>
            <th class="px-5 py-4">Table</th>
            <th class="px-5 py-4">Items</th>
            <th class="px-5 py-4">Quantity</th>
            <th class="px-5 py-4">Time</th>
            <th class="px-5 py-4">Status</th>
            <th class="px-5 py-4 text-center">Action</th>
          </tr>
        </thead>

        <tbody class="divide-y divide-slate-100">
          <tr
            v-for="order in orders"
            :key="order.id"
            class="hover:bg-blue-50/40 transition"
          >
            <td class="px-5 py-4 font-semibold text-blue-700">
              {{ order.id }}
            </td>

            <td class="px-5 py-4 font-semibold">
              {{ order.table }}
            </td>

            <td class="px-5 py-4">
              <div v-for="(item, index) in order.items" :key="index">
                {{ item.name }}
              </div>
            </td>

            <td class="px-5 py-4">
              {{ order.items.reduce((sum, item) => sum + item.quantity, 0) }}
            </td>

            <td class="px-5 py-4 text-slate-500 text-sm">
              {{ order.time }}
            </td>

            <td class="px-5 py-4">
              <OrderStatusBadge :status="order.status" />
            </td>

            <td class="px-5 py-4 text-center">
              <OrderActionButton
                :status="order.status"
                @update="
                  updateOrderStatus(
                    order.id,
                    order.status === 'Pending' ? 'Preparing' : 'Ready',
                  )
                "
              />
            </td>
          </tr>
        </tbody>
      </table>

      <KitchenEmptyState v-if="orders.length === 0" />
    </div>
  </div>
</template>
