<script setup>
import { ref, inject } from 'vue'
import { Bell, CalendarDays, ChefHat, X } from 'lucide-vue-next'
import LanguageSwitcher from '../common/LanguageSwitcher.vue'
import { useI18n } from '../../stores/i18n'

const orders = inject('kitchenOrders')
const { t, tr } = useI18n()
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
  <header class="sticky top-0 z-[1020] flex min-h-[62px] items-center justify-between gap-3 border-b border-[#e8dfd6] bg-[#fffcfa]/95 px-5 py-2.5 backdrop-blur-md md:px-7">
    <div class="kitchen-header-title pl-10 md:pl-0">
      <h2 class="text-[17px] font-bold text-[#231915]">
        {{ t('kitchen.title') }}
      </h2>
      <p class="mt-0.5 text-[12px] text-[#786a61]">
        {{ t('kitchen.subtitle') }}
      </p>
    </div>

      <div class="flex items-center gap-2 sm:gap-3">

      <div class="hidden items-center gap-2 text-xs text-[#786a61] lg:flex">
        <CalendarDays :size="18" />
        {{ new Date().toLocaleDateString() }}
      </div>
      <LanguageSwitcher compact />

      <div class="relative">
        <button
          @click="showNotifications = !showNotifications"
          class="relative grid h-10 w-10 place-items-center rounded-xl border border-[#e2d7cc] bg-white text-[#231915]"
          type="button"
          aria-label="Notifications"
          :aria-expanded="showNotifications"
        >
          <Bell :size="21" />
          <span class="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#c2410c] ring-2 ring-white"><span class="sr-only">Unread notifications</span></span>
        </button>

        <div
          v-if="showNotifications"
          class="kitchen-notifications absolute right-0 mt-2 overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white shadow-xl"
        >
          <div class="flex items-center justify-between border-b border-[#eee7df] p-4">
            <h3 class="text-sm font-bold">{{ t('kitchen.notifications') }}</h3>
            <button type="button" aria-label="Close notifications" @click="showNotifications = false">
              <X :size="18" />
            </button>
          </div>

          <div
            v-for="notification in notifications"
            :key="notification.id"
            class="border-b border-[#eee7df] p-4 last:border-0"
          >
            <p class="mb-1 text-sm font-semibold">{{ tr(notification.title) }}</p>
            <p class="mb-1 text-xs text-[#786a61]">
              {{ notification.message }}
            </p>
            <p class="text-[11px] font-semibold text-[#c2410c]">
              {{ notification.time }}
            </p>
          </div>
        </div>
      </div>

      <div class="hidden items-center gap-2 sm:flex">
        <div class="grid h-9 w-9 place-items-center rounded-full bg-[#fff1e8] text-[#c2410c]">
          <ChefHat :size="19" />
        </div>
        <span class="text-xs font-semibold">
          Chef
        </span>
      </div>
    </div>
  </header>
</template>

<style scoped>
.kitchen-notifications { z-index: 1060; width: min(20rem, calc(100vw - 1.5rem)); }
</style>
