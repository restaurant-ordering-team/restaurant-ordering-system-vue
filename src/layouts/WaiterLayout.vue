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
  UtensilsCrossed,
} from "lucide-vue-next";
import { authApi } from "../api/authApi";
import { useCurrentUser } from "../composables/useCurrentUser";

const route = useRoute();
const router = useRouter();
const { name: currentUserName, role: currentUserRole, initials: currentUserInitials, avatarUrl: currentUserAvatar, loadCurrentUser } = useCurrentUser();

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

async function logout() {
  sidebarOpen.value = false;
  notificationOpen.value = false;
  try {
    await authApi.logout();
  } catch {
    // The API helper clears local tokens even when the server is unavailable.
  }
  localStorage.removeItem("waiter_cart");
  localStorage.removeItem("waiter_selected_table");
  localStorage.removeItem("waiter_selected_session");
  await router.replace("/login");
}

onMounted(() => {
  document.addEventListener("click", handleClickOutside);
  loadCurrentUser();
});

onUnmounted(() => {
  document.removeEventListener("click", handleClickOutside);
});
</script>

<template>
  <div class="waiter-app min-h-screen bg-[#faf8f5] text-[#231915]">
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 z-40 bg-black/40 lg:hidden"
    ></div>

    <aside
      :class="[
        'fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-[#e8dfd6] bg-[#fffcfa] text-[#231915] transition-transform duration-300 lg:translate-x-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
      ]"
    >
      <div class="flex h-[76px] items-center justify-between border-b border-[#e8dfd6] px-4">
        <div class="flex min-w-0 items-center gap-2.5">
          <div class="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[#ea580c]/30 bg-[#c2410c] text-white shadow-sm shadow-[#c2410c]/20">
            <UtensilsCrossed :size="18" />
          </div>
          <div class="min-w-0">
            <h1 class="truncate text-[15px] font-bold">Grand Central Bistro</h1>
            <p class="text-[10px] uppercase tracking-wider text-[#8a7669]">Waiter workspace</p>
          </div>
        </div>

        <button
          @click="sidebarOpen = false"
          class="rounded-lg p-2 text-[#5a483d] hover:bg-[#fff5ee] lg:hidden"
        >
          <X :size="20" />
        </button>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto p-4">
        <p class="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#9a8273]">
          Main Menu
        </p>

        <RouterLink
          v-for="link in links"
          :key="link.path"
          :to="link.path"
          @click="sidebarOpen = false"
          :class="[
            'flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-colors',
            route.path === link.path || (link.path === '/waiter/orders' && route.path.startsWith('/waiter/orders/'))
              ? 'bg-[#c2410c] text-white shadow-sm shadow-[#c2410c]/20'
              : 'text-[#5a483d] hover:bg-[#fff5ee] hover:text-[#9a3412]',
          ]"
        >
          <component :is="link.icon" :size="20" />
          {{ link.name }}
        </RouterLink>
      </nav>

      <div class="border-t border-[#e8dfd6] p-3">
        <div class="mb-4 flex items-center gap-3">
          <img v-if="currentUserAvatar" :src="currentUserAvatar" :alt="currentUserName" class="h-10 w-10 rounded-full object-cover" />
          <div v-else class="flex h-10 w-10 items-center justify-center rounded-full bg-orange-700 font-bold">{{ currentUserInitials }}</div>

          <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-[#231915]">{{ currentUserName }}</p>
            <p class="text-xs text-[#8a7669]">{{ currentUserRole }}</p>
          </div>
        </div>

        <button
          @click="logout"
          class="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[#9a3412] transition hover:bg-[#fff5ee]"
        >
          <LogOut :size="20" />
          Logout
        </button>
      </div>
    </aside>

    <div class="min-h-screen lg:pl-[248px]">
      <header
        class="sticky top-0 z-30 flex min-h-[72px] items-center justify-between border-b border-[#e8dfd6] bg-[#fffcfa]/95 px-4 backdrop-blur md:px-8"
      >
        <div class="flex items-center gap-4">
          <button
            @click="sidebarOpen = true"
            class="rounded-lg p-2 text-[#5a483d] hover:bg-[#f2ece6] lg:hidden"
          >
            <Menu :size="22" />
          </button>

          <div class="min-w-0">
            <h2 class="truncate font-bold text-[#231915]">
              {{ route.meta.title || "Waiter Dashboard" }}
            </h2>
            <p class="hidden text-xs text-[#8a7669] sm:block">Grand Central Bistro · Service team</p>
          </div>
        </div>

        <div class="flex items-center gap-4">
          <div id="notification-container" class="relative">
            <button
              @click="toggleNotification"
              class="relative rounded-xl border border-[#e8dfd6] bg-[#f7f2ed] p-2.5 text-[#5a483d] transition hover:bg-[#fff5ee]"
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
                class="absolute right-0 top-12 z-50 w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-[#e8dfd6] bg-white shadow-2xl"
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
            <p class="text-sm font-semibold text-gray-800">{{ currentUserName }}</p>
            <p class="text-xs text-gray-400">{{ currentUserRole }}</p>
          </div>
        </div>
      </header>

      <main class="mx-auto w-full max-w-[1500px] p-4 md:p-7 xl:p-9">
        <RouterView />
      </main>
    </div>
  </div>
</template>

<style>
.waiter-app {
  --waiter-accent: #c2410c;
  --waiter-ink: #231915;
  --waiter-muted: #786a61;
  min-height: 100dvh;
  background: #faf8f5;
  color: var(--waiter-ink);
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
.waiter-app [class~="bg-gray-900"] { background-color: #23140e !important; }
.waiter-app [class~="bg-gray-800"]:hover { background-color: #3b261b !important; }
.waiter-app [class~="bg-gray-50"] { background-color: #faf8f5 !important; }
.waiter-app [class~="bg-gray-100"] { background-color: #f2ece6 !important; }
.waiter-app [class~="border-gray-800"] { border-color: rgba(255,255,255,.1) !important; }
.waiter-app [class~="border-gray-100"] { border-color: #e8dfd6 !important; }
.waiter-app [class~="bg-blue-600"] { background-color: var(--waiter-accent) !important; }
.waiter-app [class~="hover:bg-blue-700"]:hover,
.waiter-app [class~="hover:bg-blue-800"]:hover { background-color: #9a3412 !important; }
.waiter-app [class~="bg-blue-50"] { background-color: #fff4ed !important; }
.waiter-app [class~="bg-blue-50/70"] { background-color: rgba(255,244,237,.78) !important; }
.waiter-app [class~="bg-blue-100"] { background-color: #ffeadb !important; }
.waiter-app [class~="text-blue-600"],
.waiter-app [class~="text-blue-700"] { color: var(--waiter-accent) !important; }
.waiter-app [class~="hover:text-blue-800"]:hover { color: #7c2d12 !important; }
.waiter-app aside { box-shadow: 12px 0 32px rgba(35,25,21,.1); }
.waiter-app header { box-shadow: 0 8px 24px rgba(53,35,23,.035); }
.waiter-app main .rounded-2xl.bg-white {
  border: 1px solid #e8dfd6;
  box-shadow: 0 3px 14px rgba(35,25,21,.045);
}
.waiter-app button,
.waiter-app a,
.waiter-app input,
.waiter-app select,
.waiter-app textarea { -webkit-tap-highlight-color: transparent; }
.waiter-app :where(button, a, input, select, textarea):focus-visible {
  outline: 3px solid rgba(194,65,12,.28);
  outline-offset: 2px;
}
@media (prefers-reduced-motion: reduce) {
  .waiter-app *, .waiter-app *::before, .waiter-app *::after { transition-duration: .01ms !important; }
}
</style>
