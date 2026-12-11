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
    class="md:hidden fixed top-4 left-4 z-[60] bg-[#123c80] text-white p-2 rounded-lg"
  >
    <X v-if="isOpen" :size="22" />
    <Menu v-else :size="22" />
  </button>

  <div
    v-if="isOpen"
    @click="isOpen = false"
    class="fixed inset-0 bg-black/40 z-40 md:hidden"
  />

  <aside
    :class="isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'"
    class="fixed top-0 left-0 z-50 h-screen w-64 bg-[#123c80] text-white p-5 transition-transform duration-300"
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

    <nav class="space-y-2">
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        @click="isOpen = false"
        class="flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition"
        :class="
          isActive(item.path)
            ? 'bg-white/20 text-white font-bold'
            : 'text-blue-100 hover:bg-white/10'
        "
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
