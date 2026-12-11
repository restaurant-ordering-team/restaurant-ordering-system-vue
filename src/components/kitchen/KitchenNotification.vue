<script setup>
import { Bell, X } from "lucide-vue-next";

defineProps({
  notifications: {
    type: Array,
    default: () => [],
  },
});

defineEmits(["close"]);
</script>

<template>
  <div
    class="absolute right-0 top-12 z-50 w-80 bg-white rounded-xl shadow-xl border"
  >
    <div class="flex justify-between items-center p-4 border-b">
      <h3 class="font-bold">Notifications</h3>
      <button @click="$emit('close')">
        <X :size="18" />
      </button>
    </div>

    <div v-if="notifications.length">
      <div
        v-for="item in notifications"
        :key="item.id"
        class="p-4 border-b hover:bg-slate-50"
      >
        <div class="flex gap-3">
          <Bell :size="18" class="text-blue-600 shrink-0" />

          <div>
            <p class="text-sm font-semibold">{{ item.title }}</p>
            <p class="text-xs text-slate-500 mt-1">{{ item.message }}</p>
            <p class="text-xs text-blue-600 mt-2">{{ item.time }}</p>
          </div>
        </div>
      </div>
    </div>

    <p v-else class="text-center py-8 text-slate-400 text-sm">
      No notifications
    </p>
  </div>
</template>
