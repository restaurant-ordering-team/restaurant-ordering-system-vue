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
  try {
    const stored = localStorage.getItem('kitchen-settings')
    if (stored) settings.value = { ...settings.value, ...JSON.parse(stored) }
  } catch { localStorage.removeItem('kitchen-settings') }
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
  <div class="d-grid gap-4">

    <div class="d-flex align-items-center gap-3">
      <div class="bg-primary-subtle text-primary p-3 rounded-3">
        <Settings :size="25" />
      </div>

      <div>
        <h1 class="h2 fw-bold mb-1">Settings</h1>
        <p class="small text-secondary mb-0">
          Manage kitchen system settings
        </p>
      </div>
    </div>

    <div class="card border-0 shadow-sm"><div class="card-body p-3 p-md-4 p-xl-5 d-grid gap-4">

      <section>
        <h2 class="h5 fw-bold mb-4">General Information</h2>

        <div class="row g-4">

          <div class="col-12 col-md-6">
            <label class="form-label fw-semibold small mb-2">
              Kitchen Name
            </label>

            <div class="position-relative">
              <ChefHat
                :size="18"
                class="position-absolute top-50 start-0 translate-middle-y ms-3 text-secondary"
              />

              <input
                v-model="settings.kitchenName"
                class="form-control ps-5"
              />
            </div>
          </div>

          <div class="col-12 col-md-6">
            <label class="form-label fw-semibold small mb-2">
              User Name
            </label>

              <input
              v-model="settings.chefName"
                class="form-control"
            />
          </div>

        </div>
      </section>

      <hr class="my-0" />

      <section>
        <h2 class="h5 fw-bold mb-4">Notifications</h2>

        <div class="d-grid gap-4">

          <div class="d-flex justify-content-between align-items-center gap-3">
            <div class="d-flex gap-3 align-items-center">
              <Bell :size="21" class="text-primary" />
              <div>
                <p class="fw-semibold small mb-1">New Notifications</p>
                <p class="small text-secondary mb-0">
                  Receive notifications when a new order arrives
                </p>
              </div>
            </div>

            <input
              v-model="settings.notifications"
              type="checkbox"
              class="form-check-input"
            />
          </div>

          <div class="d-flex justify-content-between align-items-center gap-3">
            <div class="d-flex gap-3 align-items-center">
              <Volume2 :size="21" class="text-primary" />
              <div>
                <p class="fw-semibold small mb-1">Notification Sound</p>
                <p class="small text-secondary mb-0">
                  Enable sound when receiving orders
                </p>
              </div>
            </div>

            <input
              v-model="settings.sound"
              type="checkbox"
              class="form-check-input"
            />
          </div>

          <div class="d-flex justify-content-between align-items-center gap-3">
            <div class="d-flex gap-3 align-items-center">
              <RotateCcw :size="21" class="text-primary" />
              <div>
                <p class="fw-semibold small mb-1">Auto Refresh</p>
                <p class="small text-secondary mb-0">
                  Configure automatic data updates
                </p>
              </div>
            </div>

            <input
              v-model="settings.autoRefresh"
              type="checkbox"
              class="form-check-input"
            />
          </div>

        </div>
      </section>

      <hr class="my-0" />

      <div class="d-flex flex-wrap gap-2">

        <button
          @click="saveSettings"
          class="btn btn-primary d-inline-flex align-items-center gap-2"
        >
          <Save :size="17" />
          Save
        </button>

        <button
          @click="resetSettings"
          class="btn btn-outline-secondary d-inline-flex align-items-center gap-2"
        >
          <RotateCcw :size="17" />
          Reset
        </button>

      </div>

      <p v-if="saved" class="small text-success fw-semibold mb-0" role="status">
        Settings saved successfully!
      </p>

    </div></div>

  </div>
</template>
