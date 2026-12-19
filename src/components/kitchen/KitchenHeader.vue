<script setup>
import { ref, inject } from 'vue'
import { Bell, CalendarDays, ChefHat, X } from 'lucide-vue-next'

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
  <header class="navbar bg-white shadow-sm px-3 px-md-4 py-3 d-flex justify-content-between align-items-center gap-3">
    <div class="kitchen-header-title">
      <h2 class="fw-bold fs-5 text-dark-emphasis mb-1">
        Kitchen Management System
      </h2>
      <p class="small text-secondary mb-0">
        Manage food orders
      </p>
    </div>

      <div class="d-flex align-items-center gap-3 gap-md-4">

      <div class="d-none d-sm-flex align-items-center gap-2 small text-secondary">
        <CalendarDays :size="18" />
        {{ new Date().toLocaleDateString() }}
      </div>

      <div class="relative">
        <button
          @click="showNotifications = !showNotifications"
          class="btn btn-light position-relative p-2"
          type="button"
          aria-label="Notifications"
          :aria-expanded="showNotifications"
        >
          <Bell :size="21" />
          <span class="badge rounded-pill bg-danger position-absolute top-0 start-100 translate-middle p-1"><span class="visually-hidden">Unread notifications</span></span>
        </button>

        <div
          v-if="showNotifications"
          class="kitchen-notifications dropdown-menu show position-absolute end-0 top-100 mt-2 p-0 shadow"
        >
          <div class="d-flex justify-content-between align-items-center p-3 border-bottom">
            <h3 class="fw-bold fs-6 mb-0">Notifications</h3>
            <button type="button" aria-label="Close notifications" @click="showNotifications = false">
              <X :size="18" />
            </button>
          </div>

          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="p-3 border-bottom"
          >
            <p class="fw-semibold small mb-1">{{ notification.title }}</p>
            <p class="small text-secondary mb-1">
              {{ notification.message }}
            </p>
            <p class="small text-primary mb-0">
              {{ notification.time }}
            </p>
          </div>
        </div>
      </div>

      <div class="d-flex align-items-center gap-2">
        <div class="bg-primary-subtle text-primary p-2 rounded-circle">
          <ChefHat :size="19" />
        </div>
        <span class="d-none d-sm-inline small fw-semibold">
          Chef
        </span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.kitchen-header-title { padding-left: 2.8rem; }
.kitchen-notifications { z-index: 1060; width: min(20rem, calc(100vw - 1.5rem)); border-radius: .85rem; overflow: hidden; }
@media (min-width: 768px) { .kitchen-header-title { padding-left: 0; } }
</style>
