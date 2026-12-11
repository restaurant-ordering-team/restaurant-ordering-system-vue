<script setup>
import { ref, inject } from 'vue'
import { Bell, CalendarDays, X } from 'lucide-vue-next'

const orders = inject('kitchenOrders')
const showNotifications = ref(false)

const notifications = ref([
  {
    id: 1,
    title: 'New Order',
    message: 'New order from Table T01',
    time: 'Just now'
  },
  {
    id: 2,
    title: 'New Order',
    message: 'New order from Table T04',
    time: '5 mins ago'
  }
])
</script>

<template>
  <header class="bg-white shadow-sm px-5 md:px-8 py-4 flex justify-between items-center">
    <div class="pl-12 md:pl-0">
      <h2 class="font-bold text-lg text-slate-800">
        Kitchen Management System
      </h2>
      <p class="text-xs text-slate-500">
        Manage food orders
      </p>
    </div>

    <div class="flex items-center gap-4">

      <div class="hidden sm:flex items-center gap-2 text-sm text-slate-500">
        <CalendarDays :size="18" />
        {{ new Date().toLocaleDateString() }}
      </div>

      <div class="relative">
        <button
          @click="showNotifications = !showNotifications"
          class="relative p-2 rounded-lg hover:bg-slate-100"
        >
          <Bell :size="21" />
          <span class="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div
          v-if="showNotifications"
          class="absolute right-0 top-12 z-50 w-80 bg-white rounded-xl shadow-xl border"
        >
          <div class="flex justify-between items-center p-4 border-b">
            <h3 class="font-bold">Notifications</h3>
            <button @click="showNotifications = false">
              <X :size="18" />
            </button>
          </div>

          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="p-4 border-b hover:bg-slate-50"
          >
            <p class="font-semibold text-sm">{{ notification.title }}</p>
            <p class="text-xs text-slate-500 mt-1">
              {{ notification.message }}
            </p>
            <p class="text-xs text-blue-600 mt-2">
              {{ notification.time }}
            </p>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <div class="bg-blue-100 text-blue-700 p-2 rounded-full">
          <Bell :size="19" />
        </div>
        <span class="hidden sm:block text-sm font-semibold">
          Chef
        </span>
      </div>
    </div>
  </header>
</template>
