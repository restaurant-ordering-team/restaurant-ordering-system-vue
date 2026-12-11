<script setup>
import { ref, onMounted } from 'vue'
import {
  Settings,
  Save,
  Bell,
  Volume2,
  ChefHat,
  RotateCcw
} from 'lucide-vue-next'

const settings = ref({
  kitchenName: 'Restro Kitchen',
  chefName: 'Chef',
  notifications: true,
  sound: true,
  autoRefresh: true
})

const saved = ref(false)

onMounted(() => {
  const stored = localStorage.getItem('kitchen-settings')

  if (stored) {
    settings.value = {
      ...settings.value,
      ...JSON.parse(stored)
    }
  }
})

function saveSettings() {
  localStorage.setItem(
    'kitchen-settings',
    JSON.stringify(settings.value)
  )

  saved.value = true
}

function resetSettings() {
  settings.value = {
    kitchenName: 'Restro Kitchen',
    chefName: 'Chef',
    notifications: true,
    sound: true,
    autoRefresh: true
  }

  saved.value = false
}
</script>

<template>
  <div class="space-y-5">

    <div class="flex items-center gap-3">
      <div class="bg-blue-100 text-blue-700 p-3 rounded-xl">
        <Settings :size="25" />
      </div>

      <div>
        <h1 class="text-2xl font-bold">Settings</h1>
        <p class="text-sm text-slate-500">
          Manage kitchen system settings
        </p>
      </div>
    </div>

    <div class="bg-white rounded-xl shadow-sm p-5 md:p-7 space-y-7">

      <section>
        <h2 class="font-bold text-lg mb-5">General Information</h2>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5">

          <div>
            <label class="block text-sm font-semibold mb-2">
              Kitchen Name
            </label>

            <div class="relative">
              <ChefHat
                :size="18"
                class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                v-model="settings.kitchenName"
                class="w-full border rounded-lg pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold mb-2">
              User Name
            </label>

            <input
              v-model="settings.chefName"
              class="w-full border rounded-lg px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

        </div>
      </section>

      <div class="border-t" />

      <section>
        <h2 class="font-bold text-lg mb-5">Notifications</h2>

        <div class="space-y-5">

          <div class="flex justify-between items-center">
            <div class="flex gap-3 items-center">
              <Bell :size="21" class="text-blue-600" />
              <div>
                <p class="font-semibold text-sm">New Notifications</p>
                <p class="text-xs text-slate-500">
                  Receive notifications when a new order arrives
                </p>
              </div>
            </div>

            <input
              v-model="settings.notifications"
              type="checkbox"
              class="w-5 h-5 accent-blue-600"
            />
          </div>

          <div class="flex justify-between items-center">
            <div class="flex gap-3 items-center">
              <Volume2 :size="21" class="text-blue-600" />
              <div>
                <p class="font-semibold text-sm">Notification Sound</p>
                <p class="text-xs text-slate-500">
                  Enable sound when receiving orders
                </p>
              </div>
            </div>

            <input
              v-model="settings.sound"
              type="checkbox"
              class="w-5 h-5 accent-blue-600"
            />
          </div>

          <div class="flex justify-between items-center">
            <div class="flex gap-3 items-center">
              <RotateCcw :size="21" class="text-blue-600" />
              <div>
                <p class="font-semibold text-sm">Auto Refresh</p>
                <p class="text-xs text-slate-500">
                  Configure automatic data updates
                </p>
              </div>
            </div>

            <input
              v-model="settings.autoRefresh"
              type="checkbox"
              class="w-5 h-5 accent-blue-600"
            />
          </div>

        </div>
      </section>

      <div class="border-t" />

      <div class="flex flex-wrap gap-3">

        <button
          @click="saveSettings"
          class="flex items-center gap-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-sm font-semibold"
        >
          <Save :size="17" />
          Save
        </button>

        <button
          @click="resetSettings"
          class="flex items-center gap-2 px-5 py-3 border rounded-lg text-sm font-semibold hover:bg-slate-50"
        >
          <RotateCcw :size="17" />
          Reset
        </button>

      </div>

      <p v-if="saved" class="text-sm text-green-600 font-semibold">
        Settings saved successfully!
      </p>

    </div>

  </div>
</template>
