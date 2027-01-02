<script setup>
import { ref } from "vue";
import { useRoute, useRouter, RouterLink } from "vue-router";
import { useI18n } from "../../stores/i18n";
import { authApi } from "../../api/authApi";

import {
  ChefHat,
  UtensilsCrossed,
  LayoutDashboard,
  ClipboardList,
  Clock,
  CookingPot,
  CheckCircle,
  History,
  Settings,
  Menu,
  X,
  LogOut,
} from "lucide-vue-next";

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const isOpen = ref(false);

const menuItems = [
  { titleKey: "kitchen.dashboard", path: "/kitchen", icon: LayoutDashboard },
  { titleKey: "kitchen.allOrders", path: "/kitchen/orders", icon: ClipboardList },
  { titleKey: "kitchen.pending", path: "/kitchen/pending", icon: Clock },
  { titleKey: "kitchen.preparing", path: "/kitchen/preparing", icon: CookingPot },
  { titleKey: "kitchen.ready", path: "/kitchen/ready", icon: CheckCircle },
  { titleKey: "kitchen.history", path: "/kitchen/history", icon: History },
  { titleKey: "kitchen.settings", path: "/kitchen/settings", icon: Settings },
];

function isActive(path) {
  if (path === "/kitchen") {
    return route.path === "/kitchen";
  }

  return route.path === path;
}

async function logout() {
  isOpen.value = false;
  try {
    await authApi.logout();
  } catch {
    localStorage.removeItem("user");
  }
  await router.replace("/login");
}
</script>

<template>
  <button
    @click="isOpen = !isOpen"
    class="fixed left-4 top-4 z-[1060] grid h-11 w-11 place-items-center rounded-xl bg-[#c2410c] text-white shadow-lg md:hidden"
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
    class="kitchen-sidebar fixed inset-y-0 left-0 z-[1040] flex w-[220px] flex-col border-r border-[#e8dfd6] bg-[#fffcfa] p-4 text-[#231915]"
    :class="{ 'is-open': isOpen }"
  >
    <div class="mb-8 flex items-center gap-3 px-1">
      <div class="grid h-9 w-9 place-items-center rounded-xl border border-[#ea580c]/30 bg-[#c2410c] text-white shadow-sm shadow-[#c2410c]/20">
        <UtensilsCrossed :size="18" />
      </div>

      <div>
        <h1 class="text-[15px] font-bold">Bistro<span class="text-[#fb923c]">.</span>Order</h1>
        <p class="mt-0.5 text-[10px] uppercase tracking-wider text-[#8a7669]">{{ t('kitchen.title') }}</p>
      </div>
    </div>

    <p class="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#8a7669]">{{ t('kitchen.menu') }}</p>

    <nav class="grid gap-1.5">
      <RouterLink
        v-for="item in menuItems"
        :key="item.path"
        :to="item.path"
        @click="isOpen = false"
        class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold text-[#5a483d] transition-all"
        :class="isActive(item.path) ? '!bg-[#c2410c] !text-white shadow-sm shadow-[#c2410c]/20' : 'hover:!bg-[#fff5ee] hover:!text-[#9a3412]'"
      >
        <component :is="item.icon" :size="18" />
        <span>{{ t(item.titleKey) }}</span>
      </RouterLink>
    </nav>

    <div class="mt-auto border-t border-[#e8dfd6] pt-4">
      <div class="flex items-center gap-3 rounded-xl bg-[#faf8f5] p-3">
        <div class="grid h-9 w-9 place-items-center rounded-full bg-[#c2410c]">
          <ChefHat :size="18" />
        </div>

        <div>
          <p class="text-sm font-bold">Chef</p>
          <p class="text-[11px] text-[#baa79a]">{{ t('kitchen.staff') }}</p>
        </div>
      </div>
      <button
        type="button"
        class="mt-3 flex min-h-[38px] w-full items-center gap-2 rounded-lg border border-[#f0ded4] px-3 text-left text-xs font-semibold text-[#c2410c] transition hover:bg-[#fff3eb]"
        @click="logout"
      >
        <LogOut :size="15" />
        {{ t('admin.logout') }}
      </button>
    </div>
  </aside>
</template>

<style scoped>
.kitchen-sidebar { transition: transform .25s ease; box-shadow: 12px 0 32px rgba(35,25,21,.10); }
.kitchen-sidebar-backdrop { z-index: 1030; background: #14203380; }
@media (max-width: 767.98px) {
  .kitchen-sidebar { transform: translateX(-100%); }
  .kitchen-sidebar.is-open { transform: translateX(0); }
}
@media (min-width: 768px) { .kitchen-sidebar { transform: translateX(0); } }
</style>
