<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useRoute, useRouter, RouterLink, RouterView } from "vue-router";

import {
  LayoutDashboard,
  Armchair,
  Utensils,
  ClipboardList,
  Receipt,
  Menu,
  X,
  LogOut,
  Bell,
  CheckCheck,
  Clock,
  Trash2,
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();

const sidebarOpen = ref(false);
const notificationOpen = ref(false);

const notifications = ref([
  {
    id: 1,
    title: "New Order",
    message: "មានការកម្មង់ថ្មីពី Table 01",
    time: "Just now",
    read: false,
    type: "order",
  },
  {
    id: 2,
    title: "Table Request",
    message: "Table 05 ត្រូវការសេវាកម្ម",
    time: "5 minutes ago",
    read: false,
    type: "table",
  },
  {
    id: 3,
    title: "Order Completed",
    message: "Order #102 បានបញ្ចប់",
    time: "10 minutes ago",
    read: true,
    type: "success",
  },
]);

const unreadCount = computed(() => {
  return notifications.value.filter((item) => !item.read).length;
});

const links = [
  {
    name: "Dashboard",
    path: "/waiter/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Tables",
    path: "/waiter/tables",
    icon: Armchair,
  },
  {
    name: "Menu",
    path: "/waiter/menu",
    icon: Utensils,
  },
  {
    name: "Create Order",
    path: "/waiter/create-order",
    icon: ClipboardList,
  },
  {
    name: "Orders",
    path: "/waiter/orders",
    icon: Receipt,
  },
];

function toggleNotification() {
  notificationOpen.value = !notificationOpen.value;
}

function closeNotification() {
  notificationOpen.value = false;
}

function markAsRead(item) {
  item.read = true;
}

function markAllAsRead() {
  notifications.value.forEach((item) => {
    item.read = true;
  });
}

function deleteNotification(id) {
  notifications.value = notifications.value.filter((item) => item.id !== id);
}

function clearAllNotifications() {
  notifications.value = [];
}

function handleClickOutside(event) {
  const container = document.getElementById("notification-container");

  if (container && !container.contains(event.target)) {
    notificationOpen.value = false;
  }
}

function logout() {
  localStorage.removeItem("user");
  router.push("/login");
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-black/40 lg:hidden"
    ></div>

    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-gray-900 text-white transition-transform duration-300 lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <div
        class="flex h-20 items-center justify-between border-b border-gray-800 px-6"
      >
        <div>
          <h1 class="text-xl font-bold">Restaurant POS</h1>
          <p class="text-xs text-gray-400">Waiter Management</p>
        </div>

        <button
          @click="sidebarOpen = false"
          class="rounded-lg p-2 hover:bg-gray-800 lg:hidden"
        >
          <X :size="20" />
        </button>
      </div>

      <nav class="flex-1 space-y-2 overflow-y-auto p-4">
        <p class="mb-4 px-3 text-xs uppercase tracking-wider text-gray-500">
          Main Menu
        </p>

        <RouterLink
          v-for="link in links"
          :key="link.path"
          :to="link.path"
          @click="sidebarOpen = false"
          :class="[
            'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition',
            route.path === link.path
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:bg-gray-800 hover:text-white',
          ]"
        >
          <component :is="link.icon" :size="20" />
          {{ link.name }}
        </RouterLink>
      </nav>

      <div class="border-t border-gray-800 p-4">
        <div class="mb-4 flex items-center gap-3">
          <div
            class="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold"
          >
            W
          </div>

          <div>
            <p class="text-sm font-semibold">John Waiter</p>
            <p class="text-xs text-gray-400">Staff Account</p>
          </div>
        </div>

        <button
          @click="logout"
          class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-red-400 transition hover:bg-gray-800"
        >
          <LogOut :size="20" />
          Logout
        </button>
      </div>
    </aside>

    <div class="min-h-screen lg:pl-64">
      <header
        class="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 md:px-8"
      >
        <div class="flex items-center gap-4">
          <button
            @click="sidebarOpen = true"
            class="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
          >
            <Menu :size="22" />
          </button>

          <div>
            <h2 class="font-bold text-gray-800">
              {{ route.meta.title || "Waiter Dashboard" }}
            </h2>
            <p class="text-xs text-gray-400">Restaurant Management System</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div id="notification-container" class="relative">
            <button
              @click="toggleNotification"
              class="relative rounded-xl bg-gray-100 p-3 text-gray-700 transition hover:bg-gray-200"
            >
              <Bell :size="20" />

              <span
                v-if="unreadCount > 0"
                class="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-xs font-bold text-white"
              >
                {{ unreadCount }}
              </span>
            </button>

            <Transition
              enter-active-class="transition duration-200 ease-out"
              enter-from-class="translate-y-2 opacity-0"
              enter-to-class="translate-y-0 opacity-100"
              leave-active-class="transition duration-150 ease-in"
              leave-from-class="translate-y-0 opacity-100"
              leave-to-class="translate-y-2 opacity-0"
            >
              <div
                v-if="notificationOpen"
                class="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl sm:w-180"
              >
                <div
                  class="flex items-center justify-between border-b border-gray-100 p-4"
                >
                  <div>
                    <h3 class="font-bold text-gray-800">Notifications</h3>

                    <p class="mt-1 text-xs text-gray-500">
                      You have {{ unreadCount }} unread messages
                    </p>
                  </div>

                  <button
                    @click="markAllAsRead"
                    :disabled="unreadCount === 0"
                    class="flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCheck :size="15" />
                    Mark all read
                  </button>
                </div>

                <div class="max-h-200 overflow-y-auto">
                  <div
                    v-for="item in notifications"
                    :key="item.id"
                    @click="markAsRead(item)"
                    :class="[
                      'group flex cursor-pointer gap-3 border-b border-gray-100 p-4 transition hover:bg-gray-50',
                      !item.read ? 'bg-blue-50/70' : 'bg-white',
                    ]"
                  >
                    <div
                      class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                      :class="{
                        'bg-blue-100 text-blue-600': item.type === 'order',
                        'bg-orange-100 text-orange-600': item.type === 'table',
                        'bg-green-100 text-green-600': item.type === 'success',
                      }"
                    >
                      <Bell :size="18" />
                    </div>

                    <div class="min-w-0 flex-1">
                      <div class="flex items-center justify-between gap-2">
                        <h4 class="text-sm font-semibold text-gray-800">
                          {{ item.title }}
                        </h4>

                        <span
                          v-if="!item.read"
                          class="h-2 w-2 shrink-0 rounded-full bg-blue-600"
                        ></span>
                      </div>

                      <p class="mt-1 text-sm text-gray-600">
                        {{ item.message }}
                      </p>

                      <div
                        class="mt-2 flex items-center gap-1 text-xs text-gray-400"
                      >
                        <Clock :size="12" />
                        {{ item.time }}
                      </div>
                    </div>

                    <button
                      @click.stop="deleteNotification(item.id)"
                      class="self-center rounded-lg p-2 text-gray-400 opacity-0 transition hover:bg-red-50 hover:text-red-500 group-hover:opacity-100"
                      title="Delete notification"
                    >
                      <Trash2 :size="16" />
                    </button>
                  </div>

                  <div
                    v-if="notifications.length === 0"
                    class="flex flex-col items-center justify-center p-10 text-center"
                  >
                    <Bell :size="35" class="mb-3 text-gray-300" />

                    <h4 class="font-semibold text-gray-700">
                      No notifications
                    </h4>

                    <p class="mt-1 text-xs text-gray-400">
                      You are all caught up!
                    </p>
                  </div>
                </div>

                <div
                  class="flex items-center justify-between border-t border-gray-100 p-3"
                >
                  <button
                    @click="clearAllNotifications"
                    :disabled="notifications.length === 0"
                    class="text-xs font-medium text-red-500 hover:text-red-700 disabled:opacity-40"
                  >
                    Clear all
                  </button>

                  <button
                    @click="closeNotification"
                    class="text-xs font-semibold text-blue-600 hover:text-blue-800"
                  >
                    Close
                  </button>
                </div>
              </div>
            </Transition>
          </div>

          <div class="hidden text-right sm:block">
            <p class="text-sm font-semibold text-gray-800">John Waiter</p>
            <p class="text-xs text-gray-400">Waiter</p>
          </div>
        </div>
      </header>

      <main class="p-4 md:p-8">
        <RouterView />
      </main>
    </div>
  </div>
</template>
