<script setup>
import { ref } from "vue";
import { useRoute, RouterLink } from "vue-router";

import {
  ChefHat,
  LayoutDashboard,
  ClipboardList,
  Clock,
  CookingPot,
  CheckCircle,
  History,
  Settings,
  Menu,
  X,
} from "lucide-vue-next";

const route = useRoute();
const isOpen = ref(false);

const menuItems = [
  {
    title: "Dashboard",
    path: "/kitchen",
    icon: LayoutDashboard,
  },
  {
    title: "All Orders",
    path: "/kitchen/orders",
    icon: ClipboardList,
  },
  {
    title: "Pending",
    path: "/kitchen/pending",
    icon: Clock,
  },
  {
    title: "Preparing",
    path: "/kitchen/preparing",
    icon: CookingPot,
  },
  {
    title: "Ready",
    path: "/kitchen/ready",
    icon: CheckCircle,
  },
  {
    title: "Order History",
    path: "/kitchen/history",
    icon: History,
  },
  {
    title: "Settings",
    path: "/kitchen/settings",
    icon: Settings,
  },
];

function isActive(path) {
  if (path === "/kitchen") {
    return route.path === "/kitchen";
  }

  return route.path === path;
}
</script>

<template>
  <button
    @click="isOpen = !isOpen"
    class="btn btn-primary d-md-none position-fixed top-0 start-0 m-3 z-3 kitchen-mobile-toggle"
    type="button"
    :aria-label="isOpen ? 'Close kitchen navigation' : 'Open kitchen navigation'"
    :aria-expanded="isOpen"
    aria-controls="kitchen-navigation"
  >
    <X v-if="isOpen" :size="22" />
    <Menu v-else :size="22" />
  </button>

  <div
    v-if="isOpen"
    @click="isOpen = false"
    class="kitchen-sidebar-backdrop position-fixed top-0 start-0 w-100 h-100 d-md-none"
  />

  <aside
    id="kitchen-navigation"
    class="kitchen-sidebar position-fixed top-0 start-0 d-flex flex-column text-white p-4"
    :class="{ 'is-open': isOpen }"
  >
    <div class="flex items-center gap-3 mb-10">
      <div class="bg-white/15 p-3 rounded-xl">
        <ChefHat :size="30" />
      </div>

      <div>
        <h1 class="font-bold text-xl">Kitchen</h1>
        <p class="text-blue-200 text-xs">Kitchen Management</p>
      </div>
    </div>

    <p class="text-xs uppercase text-blue-300 font-bold mb-3">Kitchen Menu</p>

    <nav class="nav flex-column gap-2">
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        @click="isOpen = false"
        class="nav-link d-flex align-items-center gap-3 px-3 py-3 rounded-3"
        :class="{ active: isActive(item.path) }"
      >
        <component :is="item.icon" :size="19" />
        <span>{{ item.title }}</span>
      </RouterLink>
    </nav>

    <div class="absolute bottom-5 left-5 right-5 border-t border-white/20 pt-4">
      <div class="flex items-center gap-3">
        <div
          class="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center"
        >
          <ChefHat :size="19" />
        </div>

        <div>
          <p class="text-sm font-bold">Chef</p>
          <p class="text-xs text-blue-200">Kitchen Staff</p>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.kitchen-sidebar { z-index: 1040; width: 16rem; height: 100vh; overflow-y: auto; background: #123c80; transition: transform .25s ease; }
.kitchen-sidebar .nav-link { color: #d8e7ff; font-size: .92rem; transition: background .15s ease; }
.kitchen-sidebar .nav-link:hover { color: #fff; background: #ffffff16; }
.kitchen-sidebar .nav-link.active { color: #fff; background: #ffffff26; font-weight: 700; }
.kitchen-mobile-toggle { z-index: 1050; background-color: #123c80; border-color: #123c80; }
.kitchen-sidebar-backdrop { z-index: 1030; background: #14203380; }
@media (max-width: 767.98px) {
  .kitchen-sidebar { transform: translateX(-100%); }
  .kitchen-sidebar.is-open { transform: translateX(0); }
}
@media (min-width: 768px) { .kitchen-sidebar { transform: translateX(0); } }
</style>
